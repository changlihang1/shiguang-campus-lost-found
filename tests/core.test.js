/* Node.js 业务规则测试：node tests/core.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const Core = require("../assets/core.js");
const seed = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "seed.json"), "utf8"));
const NOW = "2026-12-23T00:00:00";
let passed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log("PASS  " + name);
  } catch (error) {
    console.error("FAIL  " + name);
    throw error;
  }
}

test("初始数据统计正确", () => {
  const s = Core.dashboardStats(Core.cloneSeed(seed));
  assert.equal(s.total, 16);
  assert.equal(s.open, 12);
  assert.equal(s.closed, 4);
  assert.equal(s.lostTotal, 8);
  assert.equal(s.foundTotal, 8);
  assert.equal(s.pendingClaims, 3);
  assert.equal(s.returnedRate, 25);
  assert.equal(s.categories[0].name, "生活用品");
  assert.equal(s.categories[0].count, 6);
  assert.equal(s.locations[0].name, "图书馆");
  assert.equal(s.locations[0].count, 5);
});

test("保温杯强匹配为 100 分且理由正确", () => {
  const state = Core.cloneSeed(seed);
  const n = state.notices.find((x) => x.id === "N007");
  const matches = Core.findMatches(n, state.notices);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].notice.id, "N008");
  assert.equal(matches[0].score, 100);
  assert.ok(matches[0].reasons.includes("同类别 +35"));
  assert.ok(matches[0].reasons.includes("同地点 +25"));
  assert.ok(matches[0].reasons.includes("共同特征：黑色、保温杯、贴纸 +15"));
});

test("雨伞颜色不一致扣 20 分，但仍达到疑似阈值", () => {
  const state = Core.cloneSeed(seed);
  const n = state.notices.find((x) => x.id === "N001");
  const matches = Core.findMatches(n, state.notices);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].notice.id, "N002");
  assert.equal(matches[0].score, 75);
  assert.ok(matches[0].reasons.includes("颜色描述不一致 -20"));
});

test("耳机 95 分、钥匙 90 分", () => {
  const state = Core.cloneSeed(seed);
  const byId = (id) => state.notices.find((x) => x.id === id);
  assert.equal(Core.findMatches(byId("N003"), state.notices)[0].score, 95);
  assert.equal(Core.findMatches(byId("N009"), state.notices)[0].score, 90);
  assert.equal(Core.findMatches(byId("N009"), state.notices)[0].notice.id, "N010");
});

test("防误报：无共同特征或不同颜色不进入候选", () => {
  const state = Core.cloneSeed(seed);
  const byId = (id) => state.notices.find((x) => x.id === id);
  assert.equal(Core.findMatches(byId("N011"), state.notices).length, 0); // 教材 vs 文件袋
  assert.equal(Core.findMatches(byId("N008"), state.notices).length, 1); // 不把粉色杯当候选
  assert.equal(Core.findMatches(byId("N008"), state.notices)[0].notice.id, "N007");
});

test("启事字段校验：空表单返回明确错误提示", () => {
  const errors = Core.validateNotice({});
  assert.deepEqual(Object.keys(errors).sort(), ["category", "contact", "description", "eventDate", "features", "location", "title", "type"]);
  assert.equal(errors.title, "标题应为 2～30 个字符");
});

test("启事字段校验：合法输入通过，未来时间不通过", () => {
  const input = {
    type: "found", title: "图书馆捡到一把蓝色折叠伞", category: "生活用品", location: "图书馆",
    eventDate: "2026-12-18T10:00:00", contact: "13800001234", features: ["折叠", "雨伞", "蓝色"],
    description: "在一楼阅览区捡到一把蓝色折叠伞，请失主描述挂件特征。"
  };
  assert.deepEqual(Core.validateNotice(input, NOW), {});
  const future = Core.validateNotice(Object.assign({}, input, { eventDate: "2026-12-24T10:00:00" }), NOW);
  assert.equal(future.eventDate, "时间不能晚于当前时间");
});

test("发布招领启事后自动匹配到失主的寻物启事", () => {
  const state = Core.cloneSeed(seed);
  const result = Core.addNotice(state, {
    type: "found", title: "图书馆捡到一把蓝色折叠伞", category: "生活用品", location: "图书馆",
    eventDate: "2026-12-18T10:00:00", contact: "13800001234", features: ["折叠", "雨伞", "蓝色"],
    description: "在一楼阅览区捡到一把蓝色折叠伞，请失主描述挂件特征。"
  }, NOW);
  assert.equal(result.notice.id, "N017");
  assert.equal(result.matches.length, 1);
  assert.equal(result.matches[0].notice.id, "N001");
  assert.equal(result.matches[0].score, 100);
  assert.equal(state.notices.length, 17);
});

test("认领校验：凭证太短或手机号不合法会被拒绝", () => {
  const state = Core.cloneSeed(seed);
  assert.throws(() => Core.submitClaim(state, "N007", { proof: "我的", contact: "123" }, NOW), /至少 8 个字符/);
  assert.throws(() => Core.submitClaim(state, "N002", { proof: "伞柄有一个浅色小熊挂件，右侧伞骨补过。", contact: "13800001001" }, NOW), /已经提交过/);
  assert.throws(() => Core.submitClaim(state, "N001", { proof: "这是我丢的雨伞，请还给我。", contact: "13800001001" }, NOW), /只有招领启事/);
});

test("提交认领成功，待审核数加一", () => {
  const state = Core.cloneSeed(seed);
  const claim = Core.submitClaim(state, "N007", { proof: "杯套内侧写着我的名字，杯底有蓝色小鱼贴纸。", contact: "13800001020" }, NOW);
  assert.equal(claim.id, "C006");
  assert.equal(claim.status, "pending");
  assert.equal(Core.dashboardStats(state).pendingClaims, 4);
});

test("管理员通过一个认领：启事结案，同一启事其他待审核申请自动驳回", () => {
  const state = Core.cloneSeed(seed);
  Core.reviewClaim(state, "C001", "approved", undefined, NOW);
  const notice = state.notices.find((x) => x.id === "N007");
  const c001 = state.claims.find((x) => x.id === "C001");
  const c002 = state.claims.find((x) => x.id === "C002");
  assert.equal(notice.status, "closed");
  assert.equal(c001.status, "approved");
  assert.equal(c002.status, "rejected");
  assert.match(c002.reviewNote, /已结案/);
  assert.equal(Core.dashboardStats(state).pendingClaims, 1);
  assert.equal(Core.dashboardStats(state).closed, 5);
  assert.throws(() => Core.reviewClaim(state, "C001", "approved", undefined, NOW), /已经处理/);
});

test("管理员驳回认领后启事保持进行中", () => {
  const state = Core.cloneSeed(seed);
  Core.reviewClaim(state, "C003", "rejected", "请补充挂件朝向等细节。", NOW);
  assert.equal(state.claims.find((x) => x.id === "C003").status, "rejected");
  assert.equal(state.notices.find((x) => x.id === "N002").status, "open");
});

test("公开列表筛选与关键词搜索正常", () => {
  const state = Core.cloneSeed(seed);
  assert.equal(Core.filterNotices(state, { status: "open" }).length, 12);
  assert.equal(Core.filterNotices(state, { status: "open", type: "lost" }).length, 6);
  assert.equal(Core.filterNotices(state, { status: "open", category: "生活用品" }).length, 5);
  const result = Core.filterNotices(state, { status: "open", q: "图书馆" });
  assert.ok(result.length >= 4);
  assert.ok(result.every((n) => [n.title, n.description, n.category, n.location, n.features.join(" ")].join(" ").includes("图书馆")));
  assert.equal(Core.filterNotices(state, { status: "closed" }).length, 4);
  assert.equal(Core.filterNotices(state, { status: "all" }).length, 16);
});

console.log("\n" + passed + " tests passed.");
