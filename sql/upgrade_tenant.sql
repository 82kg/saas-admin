-- ----------------------------
-- 多租户改造：存量单租户数据升级脚本
-- 执行前请先备份数据库
-- 默认租户 id = 1，code = 'default'，所有存量数据归属默认租户
-- ----------------------------
SET NAMES utf8mb4;

-- 1. 新增租户表
CREATE TABLE IF NOT EXISTS `speed_tenant` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(50) NOT NULL DEFAULT '' COMMENT '租户编码，登录时使用',
  `name` varchar(100) NOT NULL DEFAULT '' COMMENT '租户名称',
  `logo` varchar(255) NOT NULL DEFAULT '' COMMENT '租户 Logo',
  `contact_name` varchar(30) NOT NULL DEFAULT '' COMMENT '联系人',
  `contact_phone` varchar(20) NOT NULL DEFAULT '' COMMENT '联系电话',
  `status` tinyint(1) NOT NULL DEFAULT '1' COMMENT '1启用，2停用',
  `expire_time` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '到期时间，0为永久',
  `max_user` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '用户数上限，0为不限',
  `remark` varchar(255) NOT NULL DEFAULT '' COMMENT '备注',
  `create_time` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '创建时间',
  `update_time` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '更新时间',
  `delete_time` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '删除时间，0为未删除',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `uk_code` (`code`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC COMMENT='租户表';

-- 2. 新增平台账号表
CREATE TABLE IF NOT EXISTS `speed_platform_user` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `username` varchar(30) NOT NULL DEFAULT '' COMMENT '用户名',
  `password` varchar(255) NOT NULL DEFAULT '' COMMENT '密码',
  `realname` varchar(30) NOT NULL DEFAULT '' COMMENT '姓名',
  `status` tinyint(1) NOT NULL DEFAULT '1' COMMENT '1启用，2禁用',
  `create_time` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '创建时间',
  `update_time` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `uk_username` (`username`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC COMMENT='平台账号表';

-- 2.1 修正代码生成器表字段名拼写（create__userid -> create_userid，与代码保持一致）
ALTER TABLE `speed_generate_table` CHANGE COLUMN `create__userid` `create_userid` int(11) DEFAULT '0' COMMENT '创建人id';

-- 3. 11 张业务表加 tenant_id 字段
ALTER TABLE `speed_user`             ADD COLUMN `tenant_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '租户id' AFTER `id`;
ALTER TABLE `speed_role`             ADD COLUMN `tenant_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '租户id' AFTER `id`;
ALTER TABLE `speed_department`       ADD COLUMN `tenant_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '租户id' AFTER `id`;
ALTER TABLE `speed_menu`             ADD COLUMN `tenant_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '租户id' AFTER `id`;
ALTER TABLE `speed_auth_access`      ADD COLUMN `tenant_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '租户id' AFTER `id`;
ALTER TABLE `speed_dict`             ADD COLUMN `tenant_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '租户id' AFTER `id`;
ALTER TABLE `speed_file`             ADD COLUMN `tenant_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '租户id' AFTER `id`;
ALTER TABLE `speed_login_log`        ADD COLUMN `tenant_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '租户id' AFTER `id`;
ALTER TABLE `speed_operate_log`      ADD COLUMN `tenant_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '租户id' AFTER `id`;
ALTER TABLE `speed_user_role`        ADD COLUMN `tenant_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '租户id' AFTER `id`;
ALTER TABLE `speed_role_department`  ADD COLUMN `tenant_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '租户id' AFTER `id`;

-- 4. 角色部门关联表字符集修正
ALTER TABLE `speed_role_department` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;

-- 5. 唯一约束改造为租户内唯一
ALTER TABLE `speed_user` DROP INDEX `username`;
ALTER TABLE `speed_user` ADD UNIQUE KEY `uk_tenant_username` (`tenant_id`, `username`) USING BTREE;
ALTER TABLE `speed_role` DROP INDEX `role_key`;
ALTER TABLE `speed_role` ADD UNIQUE KEY `uk_tenant_role_key` (`tenant_id`, `role_key`) USING BTREE;

-- 6. 租户索引
ALTER TABLE `speed_user`             ADD KEY `idx_tenant` (`tenant_id`) USING BTREE;
ALTER TABLE `speed_role`             ADD KEY `idx_tenant` (`tenant_id`) USING BTREE;
ALTER TABLE `speed_department`       ADD KEY `idx_tenant` (`tenant_id`) USING BTREE;
ALTER TABLE `speed_menu`             ADD KEY `idx_tenant` (`tenant_id`) USING BTREE;
ALTER TABLE `speed_dict`             ADD KEY `idx_tenant` (`tenant_id`) USING BTREE;
ALTER TABLE `speed_file`             ADD KEY `idx_tenant` (`tenant_id`) USING BTREE;
ALTER TABLE `speed_login_log`        ADD KEY `idx_tenant` (`tenant_id`) USING BTREE;
ALTER TABLE `speed_operate_log`      ADD KEY `idx_tenant` (`tenant_id`) USING BTREE;
ALTER TABLE `speed_auth_access`      ADD KEY `idx_tenant_role` (`tenant_id`, `role_id`) USING BTREE;
ALTER TABLE `speed_user_role`        ADD KEY `idx_tenant_user` (`tenant_id`, `user_id`) USING BTREE;
ALTER TABLE `speed_role_department`  ADD KEY `idx_tenant_role` (`tenant_id`, `role_id`) USING BTREE;

-- 7. 创建默认租户
INSERT INTO `speed_tenant` (`id`, `code`, `name`, `status`, `expire_time`, `max_user`, `create_time`, `update_time`, `delete_time`)
VALUES (1, 'default', '默认租户', 1, 0, 0, UNIX_TIMESTAMP(), UNIX_TIMESTAMP(), 0);

-- 8. 存量数据归属默认租户
UPDATE `speed_user`            SET `tenant_id` = 1 WHERE `tenant_id` = 0;
UPDATE `speed_role`            SET `tenant_id` = 1 WHERE `tenant_id` = 0;
UPDATE `speed_department`      SET `tenant_id` = 1 WHERE `tenant_id` = 0;
UPDATE `speed_menu`            SET `tenant_id` = 1 WHERE `tenant_id` = 0;
UPDATE `speed_auth_access`     SET `tenant_id` = 1 WHERE `tenant_id` = 0;
UPDATE `speed_dict`            SET `tenant_id` = 1 WHERE `tenant_id` = 0;
UPDATE `speed_file`            SET `tenant_id` = 1 WHERE `tenant_id` = 0;
UPDATE `speed_login_log`       SET `tenant_id` = 1 WHERE `tenant_id` = 0;
UPDATE `speed_operate_log`     SET `tenant_id` = 1 WHERE `tenant_id` = 0;
UPDATE `speed_user_role`       SET `tenant_id` = 1 WHERE `tenant_id` = 0;
UPDATE `speed_role_department` SET `tenant_id` = 1 WHERE `tenant_id` = 0;

-- 9. 创建平台管理员账号（默认密码 123456，与租户初始管理员一致，上线后请立即修改）
INSERT INTO `speed_platform_user` (`username`, `password`, `realname`, `status`, `create_time`, `update_time`)
VALUES ('admin', '$2y$10$mH5jYh4WxS8HjqTN9Q1tu.SUyMMezQthe6.LDkZjPu7sABJTyprn6', '平台管理员', 1, UNIX_TIMESTAMP(), UNIX_TIMESTAMP());
