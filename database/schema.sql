-- 拾光 · 校园失物招领：关系型数据模型（MySQL 8.0）
-- 说明：离线演示版使用 data/seed.json + localStorage；本文件用于说明低代码平台
-- 中数据表的字段类型、约束与索引设计，字段含义与 config/data-model.json 一致。

CREATE DATABASE IF NOT EXISTS shiguang_lost_found
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE shiguang_lost_found;

CREATE TABLE IF NOT EXISTS app_user (
  id          BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  name        VARCHAR(30)  NOT NULL UNIQUE COMMENT '演示版登录姓名',
  role        ENUM('student', 'admin') NOT NULL DEFAULT 'student',
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB COMMENT='用户（演示版用姓名模拟登录身份）';

CREATE TABLE IF NOT EXISTS notice (
  id           VARCHAR(12) PRIMARY KEY COMMENT '启事编号，如 N001',
  type         ENUM('lost', 'found') NOT NULL COMMENT '寻物 / 招领',
  title        VARCHAR(30) NOT NULL,
  category     VARCHAR(20) NOT NULL,
  location     VARCHAR(20) NOT NULL,
  event_date   DATETIME NOT NULL COMMENT '丢失或拾到时间',
  features     JSON NOT NULL COMMENT '物品特征标签数组',
  description  VARCHAR(200) NOT NULL,
  contact      VARCHAR(11) NOT NULL,
  reporter     VARCHAR(30) NOT NULL,
  status       ENUM('open', 'closed') NOT NULL DEFAULT 'open',
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notice_reporter FOREIGN KEY (reporter) REFERENCES app_user(name),
  INDEX idx_notice_status_type (status, type),
  INDEX idx_notice_category_location (category, location, event_date),
  CHECK (CHAR_LENGTH(title) BETWEEN 2 AND 30),
  CHECK (CHAR_LENGTH(description) BETWEEN 10 AND 200),
  CHECK (JSON_LENGTH(features) BETWEEN 1 AND 5)
) ENGINE=InnoDB COMMENT='失物/招领启事';

CREATE TABLE IF NOT EXISTS claim (
  id            VARCHAR(12) PRIMARY KEY COMMENT '认领编号，如 C001',
  notice_id     VARCHAR(12) NOT NULL,
  claimant      VARCHAR(30) NOT NULL,
  contact       VARCHAR(11) NOT NULL,
  proof         VARCHAR(300) NOT NULL COMMENT '认领凭证，仅管理员和发布者可见',
  status        ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  submitted_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_at   DATETIME NULL,
  review_note   VARCHAR(200) NULL,
  CONSTRAINT fk_claim_notice FOREIGN KEY (notice_id) REFERENCES notice(id),
  CONSTRAINT fk_claim_claimant FOREIGN KEY (claimant) REFERENCES app_user(name),
  INDEX idx_claim_notice_status (notice_id, status),
  INDEX idx_claim_status_time (status, submitted_at),
  CHECK (CHAR_LENGTH(proof) >= 8)
) ENGINE=InnoDB COMMENT='认领申请及审核结果';

-- 业务约束补充：
-- 1. 同一用户对同一启事最多只能有一条 pending 认领。MySQL 可用生成列 + 唯一索引实现：
--    pending_key VARCHAR(80) GENERATED ALWAYS AS
--      (CASE WHEN status='pending' THEN CONCAT(claimant,'#',notice_id) ELSE NULL END) STORED,
--    UNIQUE KEY uk_one_pending (pending_key)
-- 2. 管理员通过认领时，应在同一事务内更新 claim.status、reviewed_at、review_note，
--    将 notice.status 置为 closed，并把同一 notice_id 下其他 pending 认领置为 rejected。
-- 3. 疑似匹配是计算视图，不单独存储；若数据量增大，可定时物化到 match_candidate 表。
