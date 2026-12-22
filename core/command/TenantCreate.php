<?php

namespace core\command;

use think\console\Command;
use think\console\Input;
use think\console\input\Option;
use think\console\Output;
use app\service\system\TenantProvisionService;

/**
 * 开通新租户命令
 *
 * 用法：php think tenant:create --code=demo --name=演示企业
 */
class TenantCreate extends Command
{
    /**
     * 配置命令
     *
     * @return void
     */
    protected function configure()
    {
        $this->setName('tenant:create')
            ->addOption('code', null, Option::VALUE_REQUIRED, '租户编码（登录时使用）')
            ->addOption('name', null, Option::VALUE_OPTIONAL, '租户名称', '')
            ->addOption('expire_time', null, Option::VALUE_OPTIONAL, '到期时间（0 为永久）', 0)
            ->addOption('max_user', null, Option::VALUE_OPTIONAL, '用户数上限（0 为不限）', 0)
            ->setDescription('开通新租户');
    }

    /**
     * 执行命令
     *
     * @param Input $input 输入
     * @param Output $output 输出
     * @return int
     */
    protected function execute(Input $input, Output $output)
    {
        $code = trim((string) $input->getOption('code'));
        if (!$code) {
            $output->writeln('<error>请通过 --code 指定租户编码</error>');
            return 1;
        }

        try {
            $service = new TenantProvisionService();
            $result = $service->create([
                'code' => $code,
                'name' => (string) $input->getOption('name') ?: $code,
                'expire_time' => (int) $input->getOption('expire_time'),
                'max_user' => (int) $input->getOption('max_user'),
            ]);
            $output->writeln('<info>租户开通成功</info>');
            $output->writeln('租户编码：' . $result['code']);
            $output->writeln('管理员账号：' . $result['admin_username']);
            $output->writeln('管理员初始密码：' . $result['admin_password']);
            return 0;
        } catch (\Throwable $e) {
            $output->writeln('<error>开通失败：' . $e->getMessage() . '</error>');
            return 1;
        }
    }
}
