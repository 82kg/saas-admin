

SET NAMES utf8mb4 COLLATE utf8mb4_general_ci;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for saas_platform_user
-- ----------------------------
DROP TABLE IF EXISTS `saas_platform_user`;
CREATE TABLE `saas_platform_user` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `username` varchar(30) NOT NULL DEFAULT '' COMMENT '用户名',
  `password` varchar(255) NOT NULL DEFAULT '' COMMENT '密码',
  `realname` varchar(30) NOT NULL DEFAULT '' COMMENT '姓名',
  `status` tinyint(1) NOT NULL DEFAULT '1' COMMENT '1启用，2禁用',
  `create_time` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '创建时间',
  `update_time` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `uk_username` (`username`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC COMMENT='平台账号表';

-- ----------------------------
-- Records of saas_platform_user
-- ----------------------------
BEGIN;
INSERT INTO `saas_platform_user` (`id`, `username`, `password`, `realname`, `status`, `create_time`, `update_time`) VALUES (1, 'admin', '$2y$10$mH5jYh4WxS8HjqTN9Q1tu.SUyMMezQthe6.LDkZjPu7sABJTyprn6', '平台管理员', 1, UNIX_TIMESTAMP(), UNIX_TIMESTAMP());
COMMIT;

-- ----------------------------
-- Table structure for saas_tenant
-- ----------------------------
DROP TABLE IF EXISTS `saas_tenant`;
CREATE TABLE `saas_tenant` (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC COMMENT='租户表';

-- ----------------------------
-- Records of saas_tenant
-- ----------------------------
BEGIN;
INSERT INTO `saas_tenant` (`id`, `code`, `name`, `status`, `expire_time`, `max_user`, `create_time`, `update_time`, `delete_time`) VALUES (1, 'default', '默认租户', 1, 0, 0, UNIX_TIMESTAMP(), UNIX_TIMESTAMP(), 0);
COMMIT;

-- ----------------------------
-- Table structure for saas_auth_access
-- ----------------------------
DROP TABLE IF EXISTS `saas_auth_access`;
CREATE TABLE `saas_auth_access` (
  `id` int(10) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '租户id',
  `role_id` int(10) NOT NULL DEFAULT '0' COMMENT '角色id',
  `menu_id` int(10) NOT NULL DEFAULT '0' COMMENT '菜单id',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_tenant_role` (`tenant_id`, `role_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=5716 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC COMMENT='权限菜单关联表';

-- ----------------------------
-- Records of saas_auth_access
-- ----------------------------
BEGIN;
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5169, 1, 3, 28);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5170, 1, 3, 14);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5171, 1, 3, 29);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5172, 1, 3, 30);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5173, 1, 3, 77);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5174, 1, 3, 114);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5175, 1, 3, 106);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5176, 1, 3, 107);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5177, 1, 3, 38);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5178, 1, 3, 80);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5179, 1, 3, 108);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5180, 1, 3, 40);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5182, 1, 3, 45);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5183, 1, 3, 21);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5184, 1, 3, 46);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5185, 1, 3, 47);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5186, 1, 3, 81);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5187, 1, 3, 53);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5188, 1, 3, 50);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5189, 1, 3, 54);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5190, 1, 3, 82);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5191, 1, 3, 110);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5192, 1, 3, 36);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5193, 1, 3, 32);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5194, 1, 3, 78);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5196, 1, 3, 13);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5197, 1, 3, 113);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5198, 1, 3, 105);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5199, 1, 3, 16);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5200, 1, 3, 20);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5579, 1, 1, 107);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5580, 1, 1, 106);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5581, 1, 1, 119);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5582, 1, 1, 114);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5583, 1, 1, 120);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5584, 1, 1, 116);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5585, 1, 1, 130);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5586, 1, 1, 38);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5587, 1, 1, 108);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5588, 1, 1, 80);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5590, 1, 1, 40);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5592, 1, 1, 81);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5593, 1, 1, 45);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5594, 1, 1, 46);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5595, 1, 1, 47);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5596, 1, 1, 110);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5597, 1, 1, 82);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5598, 1, 1, 53);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5599, 1, 1, 54);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5600, 1, 1, 78);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5601, 1, 1, 36);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5602, 1, 1, 105);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5603, 1, 1, 113);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5604, 1, 1, 32);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5605, 1, 1, 16);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5606, 1, 1, 20);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5607, 1, 1, 21);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5608, 1, 1, 50);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5609, 1, 1, 156);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5611, 1, 1, 14);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5612, 1, 1, 77);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5613, 1, 1, 28);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5614, 1, 1, 29);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5615, 1, 1, 30);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5616, 1, 1, 13);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5620, 1, 1, 174);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5653, 1, 1, 207);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5659, 1, 1, 213);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5660, 1, 1, 214);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5661, 1, 1, 215);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5662, 1, 1, 216);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5664, 1, 1, 218);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5665, 1, 1, 219);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5666, 1, 1, 220);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5670, 1, 1, 224);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5682, 1, 1, 234);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5684, 1, 1, 236);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5686, 1, 2, 107);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5687, 1, 2, 119);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5688, 1, 2, 114);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5689, 1, 2, 80);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5690, 1, 2, 40);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5692, 1, 2, 81);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5693, 1, 2, 45);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5694, 1, 2, 46);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5695, 1, 2, 47);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5696, 1, 2, 36);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5697, 1, 2, 78);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5698, 1, 2, 32);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5699, 1, 2, 21);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5700, 1, 2, 106);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5701, 1, 2, 105);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5702, 1, 2, 113);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5703, 1, 2, 20);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5704, 1, 2, 156);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5705, 1, 2, 13);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5706, 1, 5, 156);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5707, 1, 5, 105);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5708, 1, 5, 113);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5709, 1, 5, 106);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5710, 1, 5, 119);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5711, 1, 5, 107);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5712, 1, 5, 120);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5713, 1, 5, 114);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5714, 1, 5, 116);
INSERT INTO `saas_auth_access` (`id`, `tenant_id`, `role_id`, `menu_id`) VALUES (5715, 1, 5, 13);
COMMIT;

-- ----------------------------
-- Table structure for saas_department
-- ----------------------------
DROP TABLE IF EXISTS `saas_department`;
CREATE TABLE `saas_department` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '租户id',
  `name` varchar(30) NOT NULL DEFAULT '' COMMENT '部门名称',
  `parent_id` int(11) NOT NULL DEFAULT '0' COMMENT '父级部门',
  `sort` smallint(5) NOT NULL DEFAULT '8' COMMENT '部门排序',
  `leader_id` int(11) NOT NULL DEFAULT '0' COMMENT '部门负责人',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_tenant` (`tenant_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC COMMENT='部门表';

-- ----------------------------
-- Records of saas_department
-- ----------------------------
BEGIN;
INSERT INTO `saas_department` (`id`, `tenant_id`, `name`, `parent_id`, `sort`, `leader_id`) VALUES (1, 1, '人事部', 4, 8, 9);
INSERT INTO `saas_department` (`id`, `tenant_id`, `name`, `parent_id`, `sort`, `leader_id`) VALUES (2, 1, '财务部', 4, 8, 22);
INSERT INTO `saas_department` (`id`, `tenant_id`, `name`, `parent_id`, `sort`, `leader_id`) VALUES (3, 1, '技术部', 4, 8, 11);
INSERT INTO `saas_department` (`id`, `tenant_id`, `name`, `parent_id`, `sort`, `leader_id`) VALUES (4, 1, '总公司', 0, 8, 18);
INSERT INTO `saas_department` (`id`, `tenant_id`, `name`, `parent_id`, `sort`, `leader_id`) VALUES (5, 1, '市场部', 4, 8, 1);
INSERT INTO `saas_department` (`id`, `tenant_id`, `name`, `parent_id`, `sort`, `leader_id`) VALUES (7, 1, '上海分公司', 0, 8, 1);
INSERT INTO `saas_department` (`id`, `tenant_id`, `name`, `parent_id`, `sort`, `leader_id`) VALUES (8, 1, '广东分公司', 0, 8, 1);
INSERT INTO `saas_department` (`id`, `tenant_id`, `name`, `parent_id`, `sort`, `leader_id`) VALUES (13, 1, '北京分公司', 0, 8, 0);
INSERT INTO `saas_department` (`id`, `tenant_id`, `name`, `parent_id`, `sort`, `leader_id`) VALUES (14, 1, '人事部', 7, 8, 0);
INSERT INTO `saas_department` (`id`, `tenant_id`, `name`, `parent_id`, `sort`, `leader_id`) VALUES (15, 1, '研发部', 4, 8, 0);
INSERT INTO `saas_department` (`id`, `tenant_id`, `name`, `parent_id`, `sort`, `leader_id`) VALUES (16, 1, '技术部', 7, 8, 0);
INSERT INTO `saas_department` (`id`, `tenant_id`, `name`, `parent_id`, `sort`, `leader_id`) VALUES (17, 1, '开发部', 8, 8, 0);
INSERT INTO `saas_department` (`id`, `tenant_id`, `name`, `parent_id`, `sort`, `leader_id`) VALUES (18, 1, '人事部', 8, 8, 22);
INSERT INTO `saas_department` (`id`, `tenant_id`, `name`, `parent_id`, `sort`, `leader_id`) VALUES (19, 1, '人事部', 13, 8, 20);
COMMIT;

-- ----------------------------
-- Table structure for saas_dict
-- ----------------------------
DROP TABLE IF EXISTS `saas_dict`;
CREATE TABLE `saas_dict` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `tenant_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '租户id',
  `type` varchar(30) NOT NULL DEFAULT '' COMMENT '字典类型',
  `name` varchar(30) NOT NULL DEFAULT '' COMMENT '中文名称',
  `value` varchar(30) NOT NULL DEFAULT '' COMMENT '字典属性值',
  `sort` smallint(5) NOT NULL DEFAULT '8' COMMENT '排序',
  `note` varchar(255) NOT NULL DEFAULT '' COMMENT '备注',
  `color` varchar(10) NOT NULL DEFAULT '' COMMENT '字典组件颜色',
  `widget_type` varchar(10) NOT NULL DEFAULT '' COMMENT '字典组件类型',
  `is_delete` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否删除，0未删除，1已删除',
  `status` tinyint(1) NOT NULL DEFAULT '1' COMMENT '状态，1启用，2禁用',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_tenant` (`tenant_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=562 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC COMMENT='字典表';

-- ----------------------------
-- Records of saas_dict
-- ----------------------------
BEGIN;
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (75, 1, 'dict_type', '字典类型', 'dict_type', 8, '', '', '', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (250, 1, 'dict_type', '菜单类型', 'menu_type', 8, '', '', 'tag', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (251, 1, 'menu_type', '目录', '0', 2, '', 'green', 'tag', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (252, 1, 'menu_type', '菜单', '1', 1, '', 'blue', 'tag', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (253, 1, 'menu_type', '权限', '2', 3, '', '', 'tag', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (429, 1, 'gender', '未知', '0', 3, '', '', 'text', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (431, 1, 'gender', '男', '1', 1, '', '', 'text', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (432, 1, 'gender', '女', '2', 2, '', '', 'text', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (489, 1, 'dict_type', '设备类型', 'device_type', 8, '', '', 'text', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (490, 1, 'dict_type', '设备级别', 'device_level', 8, '', '', 'tag', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (495, 1, 'dict_type', '岗位', 'job_post', 8, '', '', 'text', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (496, 1, 'dict_type', '职称', 'job_title', 8, '', '', 'text', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (498, 1, 'dict_type', '性别', 'gender', 8, '', '', 'text', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (526, 1, 'device_type', '一般设备', '3', 2, '', '', 'text', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (528, 1, 'device_type', '生产设备', '5', 3, '', '', 'text', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (529, 1, 'device_type', '重要设备', '6', 1, '', '', 'text', 1, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (531, 1, 'device_level', '一级', '1', 1, '', '', 'tag', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (532, 1, 'device_level', '二级', '2', 2, '', '', 'tag', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (535, 1, 'device_level', '三级', '6', 5, '', '', 'tag', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (537, 1, 'job_post', '技术岗', '2', 2, '', '', 'text', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (538, 1, 'job_post', '普通岗', '3', 1, '', '', 'text', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (539, 1, 'job_post', '管理岗', '4', 3, '', '', 'text', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (541, 1, 'job_title', '初级', '1', 4, '', '', 'text', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (542, 1, 'job_title', '中级', '2', 2, '', '', 'text', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (543, 1, 'job_title', '副高级', '3', 3, '', '', 'text', 0, 1);
INSERT INTO `saas_dict` (`id`, `tenant_id`, `type`, `name`, `value`, `sort`, `note`, `color`, `widget_type`, `is_delete`, `status`) VALUES (544, 1, 'job_title', '正高级', '4', 1, '', '', 'text', 0, 1);
COMMIT;

-- ----------------------------
-- Table structure for saas_file
-- ----------------------------
DROP TABLE IF EXISTS `saas_file`;
CREATE TABLE `saas_file` (
  `id` int(10) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '租户id',
  `url` varchar(255) NOT NULL COMMENT '文件地址',
  `mime_type` varchar(100) NOT NULL COMMENT 'mime类型',
  `file_ext` varchar(30) NOT NULL COMMENT '文件扩展名',
  `file_size` int(11) NOT NULL DEFAULT '0' COMMENT '文件大小',
  `filename` varchar(255) NOT NULL COMMENT '文件名称',
  `create_time` int(10) NOT NULL DEFAULT '0' COMMENT '上传时间',
  `user_id` varchar(30) NOT NULL DEFAULT '' COMMENT '上传用户id',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_tenant` (`tenant_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC COMMENT='文件表';

-- ----------------------------
-- Table structure for saas_generate_field
-- ----------------------------
DROP TABLE IF EXISTS `saas_generate_field`;
CREATE TABLE `saas_generate_field` (
  `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
  `table_id` int(11) NOT NULL DEFAULT '0' COMMENT '表id',
  `name` varchar(100) NOT NULL DEFAULT '' COMMENT '字段名称',
  `comment` varchar(300) NOT NULL DEFAULT '' COMMENT '字段描述',
  `type` varchar(100) NOT NULL DEFAULT '' COMMENT '字段类型',
  `is_required` tinyint(1) DEFAULT '0' COMMENT '是否必填 0-非必填 1-必填',
  `is_pk` tinyint(1) DEFAULT '0' COMMENT '是否为主键 0-不是 1-是',
  `is_insert` tinyint(1) DEFAULT '0' COMMENT '是否为插入字段 0-不是 1-是',
  `is_list` tinyint(1) DEFAULT '0' COMMENT '是否为列表字段 0-不是 1-是',
  `is_search` tinyint(1) DEFAULT '0' COMMENT '是否为查询字段 0-不是 1-是',
  `search_type` varchar(100) DEFAULT '=' COMMENT '查询类型',
  `show_type` varchar(100) DEFAULT 'input' COMMENT '显示类型',
  `dict_type` varchar(100) DEFAULT '' COMMENT '字典类型',
  `create_time` int(10) NOT NULL COMMENT '创建时间',
  `update_time` int(10) DEFAULT NULL COMMENT '修改时间',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=262 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC COMMENT='代码生成表字段信息表';


-- ----------------------------
-- Table structure for saas_generate_table
-- ----------------------------
DROP TABLE IF EXISTS `saas_generate_table`;
CREATE TABLE `saas_generate_table` (
  `id` int(11) NOT NULL AUTO_INCREMENT COMMENT 'id',
  `table_name` varchar(200) NOT NULL DEFAULT '' COMMENT '表名称',
  `table_comment` varchar(300) NOT NULL DEFAULT '' COMMENT '表描述',
  `generate_type` tinyint(1) NOT NULL DEFAULT '0' COMMENT '生成方式  0-压缩包下载 1-生成到模块',
  `module_name` varchar(100) DEFAULT '' COMMENT '模块名',
  `class_dir` varchar(100) DEFAULT '' COMMENT '类目录名',
  `create_userid` int(11) DEFAULT '0' COMMENT '创建人id',
  `menu_name` varchar(30) DEFAULT NULL COMMENT '菜单名称',
  `menu_type` tinyint(1) DEFAULT NULL COMMENT '生成菜单类型。0自动构建，1手动添加',
  `menu_pid` int(11) DEFAULT NULL COMMENT '上级菜单id',
  `delete_type` tinyint(1) NOT NULL COMMENT '删除类型，0物理删除，1软删除',
  `create_time` int(10) NOT NULL COMMENT '创建时间',
  `update_time` int(10) DEFAULT NULL COMMENT '修改时间',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=50 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC COMMENT='代码生成表信息表';


-- ----------------------------
-- Table structure for saas_login_log
-- ----------------------------
DROP TABLE IF EXISTS `saas_login_log`;
CREATE TABLE `saas_login_log` (
  `id` int(11) unsigned NOT NULL AUTO_INCREMENT,
  `tenant_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '租户id',
  `account` varchar(30) NOT NULL DEFAULT '' COMMENT '登录账号',
  `login_ip` varchar(20) NOT NULL DEFAULT '' COMMENT '登录ip',
  `browser` varchar(20) NOT NULL DEFAULT '' COMMENT '浏览器',
  `os` varchar(20) NOT NULL DEFAULT '' COMMENT '操作系统',
  `login_time` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '登录时间',
  `user_id` int(11) NOT NULL DEFAULT '0' COMMENT '用户id',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_tenant` (`tenant_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC COMMENT='登录日志表';

-- ----------------------------
-- Table structure for saas_menu
-- ----------------------------
DROP TABLE IF EXISTS `saas_menu`;
CREATE TABLE `saas_menu` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '租户id',
  `pid` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '父id',
  `path` varchar(100) NOT NULL DEFAULT '' COMMENT '路由路径',
  `component` varchar(255) NOT NULL DEFAULT '' COMMENT '路由组件',
  `hidden` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否隐藏',
  `title` varchar(30) NOT NULL DEFAULT '' COMMENT '菜单名称',
  `icon` varchar(100) NOT NULL DEFAULT '' COMMENT '菜单图标',
  `rules` varchar(100) NOT NULL DEFAULT '' COMMENT '权限节点',
  `sort` smallint(5) NOT NULL DEFAULT '1' COMMENT '排序',
  `type` tinyint(1) NOT NULL DEFAULT '0' COMMENT '0 目录，1菜单，2权限',
  `hide_children` tinyint(1) NOT NULL DEFAULT '0' COMMENT '隐藏子菜单，并且强制渲染为菜单项',
  `active_key` varchar(255) NOT NULL DEFAULT '' COMMENT '菜单高亮key',
  `open_type` tinyint(1) NOT NULL DEFAULT '0' COMMENT '打开方式 0组件，1内链，2外链',
  `link_url` varchar(500) NOT NULL DEFAULT '' COMMENT '内链地址',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_tenant` (`tenant_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=238 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC COMMENT='菜单表';

-- ----------------------------
-- Records of saas_menu
-- ----------------------------
BEGIN;
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (13, 1, 0, 'system', 'Layout', 0, '系统管理', 'setting-outlined', '', 5, 0, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (14, 1, 13, 'menu', 'system/menu/index', 0, '菜单管理', 'menu-outlined', '', 1, 1, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (16, 1, 13, 'department', 'system/department/index', 0, '部门管理', 'apartment-outlined', '', 2, 1, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (20, 1, 13, 'user', 'system/user/index', 0, '用户管理', 'team-outlined', '', 3, 1, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (21, 1, 13, 'role', 'system/role/index', 0, '角色管理', 'user-outlined', '', 4, 1, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (28, 1, 14, '', '', 0, '添加菜单', '', 'system:menu:save', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (29, 1, 14, '', '', 0, '修改菜单', '', 'system:menu:update', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (30, 1, 14, '', '', 0, '删除菜单', '', 'system:menu:delete', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (32, 1, 13, 'auth/:id', 'system/role/auth', 1, '权限设置', 'insurance-outlined', '', 10, 1, 0, 'system/role', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (36, 1, 32, '', '', 1, '保存权限', '', 'system:authAccess:save', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (38, 1, 16, '', '', 0, '删除部门', '', 'system:department:delete', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (40, 1, 20, '', '', 0, '更新用户', '', 'system:user:update', 2, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (45, 1, 21, '', '', 0, '添加角色', '', 'system:role:save', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (46, 1, 21, '', '', 0, '修改角色', '', 'system:role:update', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (47, 1, 21, '', '', 0, '删除角色', '', 'system:role:delete', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (50, 1, 13, 'dict', 'system/dict/index', 0, '字典管理', 'deployment-unit-outlined', '', 5, 1, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (53, 1, 50, '', '', 0, '修改字典', '', 'system:dict:update', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (54, 1, 50, '', '', 0, '删除字典', '', 'system:dict:delete', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (77, 1, 14, '', '', 0, '查看列表', '', 'system:menu:index', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (78, 1, 32, '', '', 1, '查看权限', '', 'system:authAccess:index', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (80, 1, 20, '', '', 0, '查看列表', '', 'system:user:index', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (81, 1, 21, '', '', 0, '查看列表', '', 'system:role:index', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (82, 1, 50, '', '', 0, '查看列表', '', 'system:dict:index', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (105, 1, 156, 'operate', 'system/logs/operate-log', 0, '操作日志', 'profile-outlined', '', 1, 1, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (106, 1, 105, '', '', 0, '查看列表', '', 'system:operateLog:index', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (107, 1, 105, '', '', 0, '清空日志', '', 'system:operateLog:clear', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (108, 1, 20, '', '', 0, '修改状态', '', 'system:user:changeStatus', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (110, 1, 50, '', '', 0, '添加字典', '', 'system:dict:save', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (113, 1, 156, 'login', 'system/logs/login-log', 0, '登录日志', 'diff-outlined', '', 1, 1, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (114, 1, 113, '', '', 0, '查看列表', '', 'system:loginLog:index', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (116, 1, 113, '', '', 0, '清空日志', '', 'system:loginLog:clear', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (119, 1, 105, '', '', 0, '删除日志', '', 'system:operateLog:delete', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (120, 1, 113, '', '', 0, '删除日志', '', 'system:loginLog:delete', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (130, 1, 16, '', '', 0, '添加部门', '', 'system:department:save', 1, 2, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (156, 1, 13, 'log', 'RouteView', 0, '日志管理', 'file-text-outlined', '', 1, 0, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (167, 1, 165, 'filetype', 'system/login_log/index', 0, '附件类型', '', '', 1, 1, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (174, 1, 213, 'https://www.antdv.com/docs/vue/introduce-cn/', 'Layout', 0, '外链', 'link-outlined', '', 1, 1, 0, '', 2, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (207, 1, 213, 'link', 'Iframe', 0, '内链', 'paper-clip-outlined', '', 1, 1, 0, '', 1, 'https://www.antdv.com/');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (213, 1, 214, 'link', 'Layout', 0, '链接', 'link-outlined', '', 8, 0, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (214, 1, 0, 'widgets', 'Layout', 0, '组件示例', 'code-outlined', '', 6, 0, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (215, 1, 214, 'table', 'widgets/table', 0, '表格', 'table-outlined', '', 1, 1, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (216, 1, 214, 'modal', 'widgets/modal/index', 0, '弹窗', 'project-outlined', '', 2, 1, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (218, 1, 214, 'upload', 'widgets/upload', 0, '上传', 'upload-outlined', '', 4, 1, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (219, 1, 214, 'editor', 'widgets/editor', 0, '富文本编辑器', 'snippets-outlined', '', 5, 1, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (220, 1, 214, 'table-select', 'widgets/table-select', 0, '表格选择器', '', '', 6, 1, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (224, 1, 214, 'note-editor', 'widgets/note-editor', 0, '文本域编辑器', '', '', 7, 1, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (234, 1, 214, 'drawer', 'widgets/drawer/index', 0, '抽屉', 'layout-outlined', '', 3, 1, 0, '', 0, '');
INSERT INTO `saas_menu` (`id`, `tenant_id`, `pid`, `path`, `component`, `hidden`, `title`, `icon`, `rules`, `sort`, `type`, `hide_children`, `active_key`, `open_type`, `link_url`) VALUES (236, 1, 20, '', '', 0, '重置密码', '', 'system:user:resetPassword', 1, 2, 0, '', 0, '');
COMMIT;

-- ----------------------------
-- Table structure for saas_operate_log
-- ----------------------------
DROP TABLE IF EXISTS `saas_operate_log`;
CREATE TABLE `saas_operate_log` (
  `id` int(11) unsigned NOT NULL AUTO_INCREMENT,
  `tenant_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '租户id',
  `module` varchar(50) NOT NULL DEFAULT '' COMMENT '模块名称',
  `operate` varchar(20) NOT NULL DEFAULT '' COMMENT '操作模块',
  `route` varchar(100) NOT NULL DEFAULT '' COMMENT '路由',
  `params` varchar(1000) NOT NULL DEFAULT '' COMMENT '参数',
  `ip` varchar(20) NOT NULL DEFAULT '' COMMENT 'ip',
  `user_id` varchar(30) NOT NULL DEFAULT '' COMMENT '操作用户',
  `method` varchar(255) NOT NULL DEFAULT '' COMMENT '请求方法',
  `create_time` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '登录时间',
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_tenant` (`tenant_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC COMMENT='操作日志';

-- ----------------------------
-- Records of saas_operate_log
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for saas_role
-- ----------------------------
DROP TABLE IF EXISTS `saas_role`;
CREATE TABLE `saas_role` (
  `id` mediumint(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '租户id',
  `status` tinyint(1) unsigned NOT NULL DEFAULT '1' COMMENT '状态',
  `name` varchar(30) NOT NULL DEFAULT '' COMMENT '名称',
  `note` varchar(100) NOT NULL DEFAULT '' COMMENT '备注',
  `role_key` varchar(30) NOT NULL DEFAULT '' COMMENT '权限标识',
  `data_range` tinyint(1) NOT NULL DEFAULT '1' COMMENT '1 全部数据 2 自定义数据 3 仅本人数据 4 部门数据 5 部门及以下数据',
  `delete_time` int(10) NOT NULL DEFAULT '0' COMMENT '删除时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `uk_tenant_role_key` (`tenant_id`, `role_key`) USING BTREE,
  KEY `idx_tenant` (`tenant_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC COMMENT='角色表';

-- ----------------------------
-- Records of saas_role
-- ----------------------------
BEGIN;
INSERT INTO `saas_role` (`id`, `tenant_id`, `status`, `name`, `note`, `role_key`, `data_range`, `delete_time`) VALUES (1, 1, 1, '超级管理员', '内置角色，不可维护', 'super_admin', 1, 0);
INSERT INTO `saas_role` (`id`, `tenant_id`, `status`, `name`, `note`, `role_key`, `data_range`, `delete_time`) VALUES (2, 1, 1, '管理员', '业务权限', 'admin', 1, 0);
INSERT INTO `saas_role` (`id`, `tenant_id`, `status`, `name`, `note`, `role_key`, `data_range`, `delete_time`) VALUES (3, 1, 1, '总经理', '', 'general', 1, 0);
INSERT INTO `saas_role` (`id`, `tenant_id`, `status`, `name`, `note`, `role_key`, `data_range`, `delete_time`) VALUES (5, 1, 1, '部门经理', '', 'manager', 1, 0);
COMMIT;

-- ----------------------------
-- Table structure for saas_role_department
-- ----------------------------
DROP TABLE IF EXISTS `saas_role_department`;
CREATE TABLE `saas_role_department` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '租户id',
  `role_id` int(11) NOT NULL,
  `dept_id` int(11) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_tenant_role` (`tenant_id`, `role_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC COMMENT='部门角色关联表';

-- ----------------------------
-- Records of saas_role_department
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for saas_user
-- ----------------------------
DROP TABLE IF EXISTS `saas_user`;
CREATE TABLE `saas_user` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '租户id',
  `username` varchar(30) NOT NULL COMMENT '用户名',
  `password` varchar(255) NOT NULL COMMENT '密码',
  `realname` varchar(10) NOT NULL DEFAULT '' COMMENT '姓名',
  `pinyin` varchar(10) NOT NULL DEFAULT '' COMMENT '拼音',
  `phone` varchar(15) NOT NULL DEFAULT '' COMMENT '手机',
  `email` varchar(50) NOT NULL DEFAULT '' COMMENT '邮箱',
  `dept_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '部门id',
  `status` tinyint(3) unsigned NOT NULL DEFAULT '1' COMMENT '1启用，2禁用',
  `create_time` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '添加时间',
  `avatar` varchar(255) NOT NULL DEFAULT '' COMMENT '头像',
  `last_login_time` int(10) NOT NULL DEFAULT '0' COMMENT '最后登录时间',
  `last_login_ip` varchar(20) NOT NULL DEFAULT '' COMMENT '最后登录的IP',
  `is_admin` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否系统管理员，0否，1是',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `uk_tenant_username` (`tenant_id`, `username`) USING BTREE COMMENT '租户内用户名唯一',
  KEY `idx_tenant` (`tenant_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC COMMENT='用户表';

-- ----------------------------
-- Records of saas_user
-- ----------------------------
BEGIN;
INSERT INTO `saas_user` (`id`, `tenant_id`, `username`, `password`, `realname`, `pinyin`, `phone`, `email`, `dept_id`, `status`, `create_time`, `avatar`, `last_login_time`, `last_login_ip`, `is_admin`) VALUES (1, 1, 'admin', '$2y$10$mH5jYh4WxS8HjqTN9Q1tu.SUyMMezQthe6.LDkZjPu7sABJTyprn6', 'super', '', '18899996666', '', 4, 1, 1748939339, '', 1750173840, '', 1);
INSERT INTO `saas_user` (`id`, `tenant_id`, `username`, `password`, `realname`, `pinyin`, `phone`, `email`, `dept_id`, `status`, `create_time`, `avatar`, `last_login_time`, `last_login_ip`, `is_admin`) VALUES (2, 1, 'demo', '$2y$10$mH5jYh4WxS8HjqTN9Q1tu.SUyMMezQthe6.LDkZjPu7sABJTyprn6', 'demo', '', '', '', 4, 1, 1748939339, '', 1750173831, '', 0);
INSERT INTO `saas_user` (`id`, `tenant_id`, `username`, `password`, `realname`, `pinyin`, `phone`, `email`, `dept_id`, `status`, `create_time`, `avatar`, `last_login_time`, `last_login_ip`, `is_admin`) VALUES (9, 1, 'test', '$2y$10$KZnWAJFpo/d4XXPLgzSuDOBv2Y7SQLcKwYbFZKQggCnawytQ4DSLK', '测试', 'cs', '', '', 15, 1, 1615864955, 'https://zos.alipayobjects.com/rmsportal/ODTLcjxAfvqbxHnVXCYX.png', 0, '', 0);
INSERT INTO `saas_user` (`id`, `tenant_id`, `username`, `password`, `realname`, `pinyin`, `phone`, `email`, `dept_id`, `status`, `create_time`, `avatar`, `last_login_time`, `last_login_ip`, `is_admin`) VALUES (10, 1, 'test2', '$2y$10$89LxsExrBliqqCW/PrOBgOeubhHJUI5tmQkZJ2dBht8ltF/puI6a.', '测试2', 'cs', '', '', 16, 1, 1615865516, '', 0, '', 0);
INSERT INTO `saas_user` (`id`, `tenant_id`, `username`, `password`, `realname`, `pinyin`, `phone`, `email`, `dept_id`, `status`, `create_time`, `avatar`, `last_login_time`, `last_login_ip`, `is_admin`) VALUES (11, 1, 'yunweu', '$2y$10$Zvbnq8TC7TavN/t/CriXC.g0d89XK4UaBiOYHOSctlwmjD2HLmdYu', '运维管理', 'ywgl', '', '', 17, 1, 1616059337, 'https://gw.alipayobjects.com/zos/antfincdn/XAosXuNZyF/BiazfanxmamNRoxxVxka.png', 0, '', 0);
INSERT INTO `saas_user` (`id`, `tenant_id`, `username`, `password`, `realname`, `pinyin`, `phone`, `email`, `dept_id`, `status`, `create_time`, `avatar`, `last_login_time`, `last_login_ip`, `is_admin`) VALUES (19, 1, 'www', '$2y$10$SFlICzdZZMZy/2VxS4tMIODzQxcoYV40TkCbS48eTYwnvZEJJAd8u', '王五', 'ww', '', '', 7, 1, 1617182546, '', 0, '', 0);
INSERT INTO `saas_user` (`id`, `tenant_id`, `username`, `password`, `realname`, `pinyin`, `phone`, `email`, `dept_id`, `status`, `create_time`, `avatar`, `last_login_time`, `last_login_ip`, `is_admin`) VALUES (20, 1, 'yang', '$2y$10$g1oVhKY1SXZmAl20SDo0xOAivYFaB4GbtDzzEjw..AcC0iNEQ/Yp2', '杨六', 'yl', '', '', 4, 1, 1645673069, '', 0, '', 0);
INSERT INTO `saas_user` (`id`, `tenant_id`, `username`, `password`, `realname`, `pinyin`, `phone`, `email`, `dept_id`, `status`, `create_time`, `avatar`, `last_login_time`, `last_login_ip`, `is_admin`) VALUES (21, 1, 'lishi', '$2y$10$e9cdcQEFEb7k9sdixmwXnuO/GD1bRN8C1xw6b1nfbPjuXxEfvP2FS', '李四', 'ls', '', '', 4, 1, 1645673088, '', 0, '', 0);
INSERT INTO `saas_user` (`id`, `tenant_id`, `username`, `password`, `realname`, `pinyin`, `phone`, `email`, `dept_id`, `status`, `create_time`, `avatar`, `last_login_time`, `last_login_ip`, `is_admin`) VALUES (22, 1, 'zhangs', '$2y$10$cl6yeliFDXHnfQ7accy4fOO3l7Jelcao9k3IdAka2hewcoZwiKAb2', '张三', 'zs', '', '', 8, 1, 1651917072, '', 0, '', 0);
INSERT INTO `saas_user` (`id`, `tenant_id`, `username`, `password`, `realname`, `pinyin`, `phone`, `email`, `dept_id`, `status`, `create_time`, `avatar`, `last_login_time`, `last_login_ip`, `is_admin`) VALUES (23, 1, 'wang', '$2y$10$ec8Ln1cnCH0wOGkeWJnJm.68.eue7d/0c2oGWQ25yynxvkOHL6SLK', '王安', 'wa', '', '', 7, 1, 1748939339, '', 0, '', 0);
COMMIT;

-- ----------------------------
-- Table structure for saas_user_role
-- ----------------------------
DROP TABLE IF EXISTS `saas_user_role`;
CREATE TABLE `saas_user_role` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(10) unsigned NOT NULL DEFAULT '0' COMMENT '租户id',
  `user_id` int(11) NOT NULL DEFAULT '0',
  `role_id` int(11) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_tenant_user` (`tenant_id`, `user_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=160 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC COMMENT='用户角色关联表';

-- ----------------------------
-- Records of saas_user_role
-- ----------------------------
BEGIN;
INSERT INTO `saas_user_role` (`id`, `tenant_id`, `user_id`, `role_id`) VALUES (108, 1, 1, 1);
INSERT INTO `saas_user_role` (`id`, `tenant_id`, `user_id`, `role_id`) VALUES (110, 1, 2, 2);
INSERT INTO `saas_user_role` (`id`, `tenant_id`, `user_id`, `role_id`) VALUES (126, 1, 19, 2);
INSERT INTO `saas_user_role` (`id`, `tenant_id`, `user_id`, `role_id`) VALUES (137, 1, 22, 3);
INSERT INTO `saas_user_role` (`id`, `tenant_id`, `user_id`, `role_id`) VALUES (138, 1, 23, 2);
INSERT INTO `saas_user_role` (`id`, `tenant_id`, `user_id`, `role_id`) VALUES (140, 1, 10, 3);
INSERT INTO `saas_user_role` (`id`, `tenant_id`, `user_id`, `role_id`) VALUES (153, 1, 11, 2);
INSERT INTO `saas_user_role` (`id`, `tenant_id`, `user_id`, `role_id`) VALUES (154, 1, 11, 5);
INSERT INTO `saas_user_role` (`id`, `tenant_id`, `user_id`, `role_id`) VALUES (155, 1, 9, 2);
INSERT INTO `saas_user_role` (`id`, `tenant_id`, `user_id`, `role_id`) VALUES (156, 1, 20, 2);
INSERT INTO `saas_user_role` (`id`, `tenant_id`, `user_id`, `role_id`) VALUES (157, 1, 20, 3);
INSERT INTO `saas_user_role` (`id`, `tenant_id`, `user_id`, `role_id`) VALUES (158, 1, 21, 2);
INSERT INTO `saas_user_role` (`id`, `tenant_id`, `user_id`, `role_id`) VALUES (159, 1, 21, 3);
COMMIT;

SET FOREIGN_KEY_CHECKS = 1;
