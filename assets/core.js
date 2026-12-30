/*
 * 拾光 · 校园失物招领
 * core.js —— 与页面无关的业务规则层，可在浏览器和 Node.js 中运行。
 * 主要负责：字段校验、启事筛选、疑似匹配打分、认领审核、看板统计。
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  } else {
    root.ShiguangCore = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const CATEGORIES = ["生活用品", "电子数码", "证件卡片", "书籍资料", "钥匙锁具", "箱包配饰", "其他"];
  const LOCATIONS = ["图书馆", "第一教学楼", "第二教学楼", "运动场", "食堂", "宿舍楼", "其他"];
  const FEATURE_OPTIONS = [
    "黑色", "白色", "蓝色", "粉色", "折叠", "雨伞", "蓝牙耳机",
    "充电盒", "保温杯", "校园卡", "卡套", "钥匙", "门禁卡", "贴纸", "教材", "双肩包"
  ];
  const TYPE_LABELS = { lost: "寻物启事", found: "招领启事" };
  const STATUS_LABELS = { open: "进行中", closed: "已结案" };
  const CLAIM_STATUS_LABELS = { pending: "待审核", approved: "已通过", rejected: "已驳回" };

  function deepCopy(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function cloneSeed(seed) {
    const data = deepCopy(seed);
    return {
      currentUser: data.currentUser || "小林",
      role: "student",
      notices: data.notices || [],
      claims: data.claims || []
    };
  }

  function nextId(prefix, list) {
    const max = list.reduce((acc, item) => {
      const n = Number(String(item.id || "").replace(/\D/g, ""));
      return Number.isFinite(n) ? Math.max(acc, n) : acc;
    }, 0);
    return prefix + String(max + 1).padStart(3, "0");
  }

  function maskContact(contact) {
    const value = String(contact || "");
    if (value.length < 7) return "***";
    return value.slice(0, 3) + "****" + value.slice(-4);
  }

  function hoursBetween(a, b) {
    return Math.abs(new Date(a).getTime() - new Date(b).getTime()) / 3600000;
  }

  /**
   * 可信度评分（满分 100）：
   * 同类别 35 + 同地点 25 + 时间接近最多 25 + 共同特征最多 15。
   * 只比较“进行中”的、类型相反且类别相同的启事。
   * 至少要有一个共同特征才进入候选；若双方都填写了颜色但完全不重合，再扣 20 分。
   * 最终得分达到 60 分及以上才作为“疑似匹配”。
   */
  function scoreMatch(a, b) {
    if (!a || !b) return null;
    if (a.status !== "open" || b.status !== "open") return null;
    if (a.type === b.type) return null;
    if (a.category !== b.category) return null;

    let score = 35;
    const reasons = ["同类别 +35"];

    const aFeatures = Array.isArray(a.features) ? a.features : [];
    const bFeatures = Array.isArray(b.features) ? b.features : [];
    const overlap = aFeatures.filter((tag) => bFeatures.includes(tag));
    // 没有可对照的物品特征时，仅凭“同类别 + 同地点 + 时间近”容易产生误报。
    if (overlap.length === 0) return null;

    if (a.location === b.location) {
      score += 25;
      reasons.push("同地点 +25");
    }

    const hours = hoursBetween(a.eventDate, b.eventDate);
    if (hours <= 24) {
      score += 25;
      reasons.push("时间相差≤24小时 +25");
    } else if (hours <= 72) {
      score += 18;
      reasons.push("时间相差≤72小时 +18");
    } else if (hours <= 168) {
      score += 8;
      reasons.push("时间相差≤7天 +8");
    }

    const featureScore = Math.min(15, overlap.length * 5);
    score += featureScore;
    reasons.push("共同特征：" + overlap.join("、") + " +" + featureScore);

    const colorTags = ["黑色", "白色", "蓝色", "粉色"];
    const aColors = aFeatures.filter((tag) => colorTags.includes(tag));
    const bColors = bFeatures.filter((tag) => colorTags.includes(tag));
    if (aColors.length > 0 && bColors.length > 0 && !aColors.some((tag) => bColors.includes(tag))) {
      score -= 20;
      reasons.push("颜色描述不一致 -20");
    }

    return { score: score, reasons: reasons, overlap: overlap, hours: Math.round(hours * 10) / 10 };
  }

  function findMatches(notice, notices) {
    return notices
      .filter((other) => other.id !== notice.id && other.type !== notice.type)
      .map((other) => {
        const result = scoreMatch(notice, other);
        return result ? { notice: other, score: result.score, reasons: result.reasons, overlap: result.overlap, hours: result.hours } : null;
      })
      .filter((item) => item && item.score >= 60)
      .sort((a, b) => b.score - a.score || a.hours - b.hours);
  }

  function validateNotice(input, now) {
    const errors = {};
    const title = String(input.title || "").trim();
    const description = String(input.description || "").trim();
    const contact = String(input.contact || "").trim();
    const eventTime = new Date(input.eventDate).getTime();
    const current = now ? new Date(now).getTime() : Date.now();

    if (!["lost", "found"].includes(input.type)) errors.type = "请选择启事类型";
    if (title.length < 2 || title.length > 30) errors.title = "标题应为 2～30 个字符";
    if (!CATEGORIES.includes(input.category)) errors.category = "请选择物品类别";
    if (!LOCATIONS.includes(input.location)) errors.location = "请选择地点";
    if (!Number.isFinite(eventTime)) errors.eventDate = "请选择丢失或拾到的时间";
    else if (eventTime > current + 5 * 60 * 1000) errors.eventDate = "时间不能晚于当前时间";
    if (description.length < 10 || description.length > 200) errors.description = "描述应为 10～200 个字符";
    if (!/^1[3-9]\d{9}$/.test(contact)) errors.contact = "请输入 11 位手机号";
    if (!Array.isArray(input.features) || input.features.length < 1) errors.features = "请至少选择 1 个物品特征";
    if (Array.isArray(input.features) && input.features.length > 5) errors.features = "最多选择 5 个物品特征";
    return errors;
  }

  function addNotice(state, input, now) {
    const errors = validateNotice(input, now || new Date());
    if (Object.keys(errors).length) {
      const error = new Error("启事信息校验未通过");
      error.details = errors;
      throw error;
    }
    const stamp = now ? new Date(now) : new Date();
    const notice = {
      id: nextId("N", state.notices),
      type: input.type,
      title: String(input.title).trim(),
      category: input.category,
      location: input.location,
      eventDate: input.eventDate,
      features: Array.from(new Set(input.features)),
      description: String(input.description).trim(),
      contact: String(input.contact).trim(),
      reporter: state.currentUser,
      status: "open",
      createdAt: stamp.toISOString()
    };
    state.notices.push(notice);
    return { notice: notice, matches: findMatches(notice, state.notices) };
  }

  function submitClaim(state, noticeId, input, now) {
    const notice = state.notices.find((item) => item.id === noticeId);
    if (!notice) throw new Error("启事不存在");
    if (notice.type !== "found") throw new Error("只有招领启事可以提交认领");
    if (notice.status !== "open") throw new Error("该启事已经结案");
    if (notice.reporter === state.currentUser) throw new Error("不能认领自己发布的招领启事");

    const proof = String(input.proof || "").trim();
    const contact = String(input.contact || "").trim();
    if (proof.length < 8) throw new Error("请填写至少 8 个字符的认领凭证");
    if (!/^1[3-9]\d{9}$/.test(contact)) throw new Error("请输入 11 位手机号");
    const duplicate = state.claims.some(
      (claim) => claim.noticeId === noticeId && claim.claimant === state.currentUser && claim.status === "pending"
    );
    if (duplicate) throw new Error("你已经提交过这条启事的认领申请");

    const claim = {
      id: nextId("C", state.claims),
      noticeId: noticeId,
      claimant: state.currentUser,
      contact: contact,
      proof: proof,
      status: "pending",
      submittedAt: (now ? new Date(now) : new Date()).toISOString(),
      reviewNote: ""
    };
    state.claims.push(claim);
    return claim;
  }

  function reviewClaim(state, claimId, decision, note, now) {
    if (!["approved", "rejected"].includes(decision)) throw new Error("审核动作不合法");
    const claim = state.claims.find((item) => item.id === claimId);
    if (!claim) throw new Error("认领记录不存在");
    if (claim.status !== "pending") throw new Error("该认领记录已经处理");
    const notice = state.notices.find((item) => item.id === claim.noticeId);
    const reviewedAt = (now ? new Date(now) : new Date()).toISOString();

    claim.status = decision;
    claim.reviewedAt = reviewedAt;
    claim.reviewNote = note || (decision === "approved" ? "凭证核对一致，同意归还。" : "凭证信息不足，暂未通过。");

    if (decision === "approved" && notice) {
      notice.status = "closed";
      state.claims.forEach((other) => {
        if (other.id !== claim.id && other.noticeId === notice.id && other.status === "pending") {
          other.status = "rejected";
          other.reviewedAt = reviewedAt;
          other.reviewNote = "该启事已结案，感谢你的关注。";
        }
      });
    }
    return claim;
  }

  function filterNotices(state, filters) {
    const f = filters || {};
    const keyword = String(f.q || "").trim().toLowerCase();
    const status = f.status || "open";
    return state.notices
      .filter((item) => (status === "all" ? true : item.status === status))
      .filter((item) => (!f.type || f.type === "all" ? true : item.type === f.type))
      .filter((item) => (!f.category || f.category === "all" ? true : item.category === f.category))
      .filter((item) => (!f.location || f.location === "all" ? true : item.location === f.location))
      .filter((item) => {
        if (!keyword) return true;
        return [item.title, item.description, item.category, item.location, item.features.join(" ")]
          .join(" ").toLowerCase().includes(keyword);
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  function dashboardStats(state) {
    const notices = state.notices;
    const total = notices.length;
    const closed = notices.filter((item) => item.status === "closed").length;
    const open = total - closed;
    const countBy = (key) => {
      const map = {};
      notices.forEach((item) => {
        const value = item[key];
        map[value] = (map[value] || 0) + 1;
      });
      return Object.entries(map)
        .map(([name, count]) => ({ name: name, count: count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "zh-CN"));
    };
    return {
      total: total,
      open: open,
      closed: closed,
      returnedRate: total ? Math.round((closed / total) * 1000) / 10 : 0,
      lostTotal: notices.filter((item) => item.type === "lost").length,
      foundTotal: notices.filter((item) => item.type === "found").length,
      pendingClaims: state.claims.filter((item) => item.status === "pending").length,
      approvedClaims: state.claims.filter((item) => item.status === "approved").length,
      categories: countBy("category"),
      locations: countBy("location")
    };
  }

  return {
    CATEGORIES: CATEGORIES,
    LOCATIONS: LOCATIONS,
    FEATURE_OPTIONS: FEATURE_OPTIONS,
    TYPE_LABELS: TYPE_LABELS,
    STATUS_LABELS: STATUS_LABELS,
    CLAIM_STATUS_LABELS: CLAIM_STATUS_LABELS,
    cloneSeed: cloneSeed,
    nextId: nextId,
    maskContact: maskContact,
    scoreMatch: scoreMatch,
    findMatches: findMatches,
    validateNotice: validateNotice,
    addNotice: addNotice,
    submitClaim: submitClaim,
    reviewClaim: reviewClaim,
    filterNotices: filterNotices,
    dashboardStats: dashboardStats
  };
});
