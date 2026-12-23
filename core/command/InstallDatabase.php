<?php

namespace core\command;

use think\console\Command;
use think\console\Input;
use think\console\Output;
use think\facade\Db;
use think\facade\Config;

class InstallDatabase extends Command
{
    protected function configure()
    {
        $this->setName('install:database')
            ->setDescription('自动安装数据库');
    }

    protected function execute(Input $input, Output $output)
    {
        // 环境检查
        $this->checkEnvironment($output);

        // 获取数据库配置
        $config = Config::get('database.connections.mysql');
        $dbName = $config['database'];

        // 显示进度
        $output->writeln('<comment>开始数据库安装...</comment>');

        try {
            // 1. 检查数据库连接
            $output->writeln("\n<comment>[1/3] 检查MySQL服务器...</comment>");
            $this->checkMysqlConnection($config);
            $output->writeln('<info>✓ MySQL服务器连接正常</info>');

            // 2. 检查并处理数据库
            $output->writeln("\n<comment>[2/3] 检查数据库连接...</comment>");
            if ($this->checkDatabaseConnection()) {
                $output->writeln('<info>✓ 数据库连接成功</info>');
                // 数据库存在，检查是否为空
                if (!$this->isDatabaseEmpty()) {
                    $output->writeln("\n<error>安装中止：数据库 '{$dbName}' 中存在非空表</error>");
                    $output->writeln('<comment>为确保数据安全，初始化安装需要完全空的数据库</comment>');
                    $output->writeln('<comment>解决方案：</comment>');
                    $output->writeln('1. 请手动清空数据库 ' . $dbName . ' 中的所有表');
                    $output->writeln('2. 或者创建一个新的空数据库并修改配置');
                    throw new \RuntimeException("'{$dbName}' 不是一个空数据库");
                }
            } else {
                // 数据库不存在，创建
                $output->writeln('<comment>数据库不存在，尝试创建...</comment>');
                $this->createDatabase($config, $dbName);
                $output->writeln("<info>✓ 数据库 '{$dbName}' 创建成功</info>");
            }


            //  4. 执行SQL安装
            $output->writeln("\n<comment>[3/3] 执行SQL安装...</comment>");
            $this->executeSqlFile($output);
            $this->verifyInstallation($config);

            // 5. 生成随机JWT密钥写入 config/jwt.php
            $this->generateJwtSecret();

            // 6. 创建默认租户（模板租户）
            $this->createDefaultTenant($output);

            // 完成
            $output->writeln("\n<info>数据初始化成功！</info>");
            $output->writeln("<info>默认管理员账号：admin</info>");
            $output->writeln("<info>默认管理员密码：123456</info>");
            return 0;
        } catch (\Exception $e) {
            $output->writeln("\n<error>安装失败: " . $e->getMessage() . "</error>");
            return 1;
        }
    }

    /**
     * 环境检查
     */
    protected function checkEnvironment(Output $output): void
    {
        $output->writeln('<comment>正在检查环境...</comment>');
        $passed = true;

        // 检查PHP版本
        if (version_compare(PHP_VERSION, '8.2') < 0) {
            $output->writeln('<error>PHP版本必须 >= 8.2 (当前: ' . PHP_VERSION . ')</error>');
            $passed = false;
        }

        // 检查MySQL扩展
        if (!extension_loaded('pdo_mysql')) {
            $output->writeln('<error>未加载PDO MySQL扩展</error>');
            $passed = false;
        }

        if (!$passed) {
            throw new \RuntimeException('环境检查未通过');
        }
    }


    /**
     * 检查mysql服务器连接
     */
    protected function checkMysqlConnection($config): void
    {
        try {
            // 创建一个DSN字符串，用于PDO连接
            $dsn = "{$config['type']}:host={$config['hostname']};port={$config['hostport']};charset={$config['charset']}";

            // 尝试通过PDO连接到数据库
            $pdo = new \PDO($dsn, $config['username'], $config['password'], $config['params'] ?? []);

            // 设置PDO错误模式为异常，以便捕获连接错误
            $pdo->setAttribute(\PDO::ATTR_ERRMODE, \PDO::ERRMODE_EXCEPTION);
        } catch (\Exception $e) {
            throw new \RuntimeException('数据库连接失败: ' . $e->getMessage());
        }
    }




    /**
     * 检查数据库连接
     */
    protected function checkDatabaseConnection(): bool
    {
        try {
            Db::connect()->query('SELECT 1');
            return true;
        } catch (\Exception $e) {
            return false;
        }
    }


    /**
     * 检查数据库是否存在
     */
    protected function databaseExists($dbName): bool
    {
        try {
            $result = Db::connect()->query(
                "SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = ?",
                [$dbName]
            );
            return !empty($result);
        } catch (\Exception $e) {
            throw new \RuntimeException('数据库检查失败: ' . $e->getMessage());
        }
    }

    /**
     * 检查数据库是否为空
     */
    protected function isDatabaseEmpty(): bool
    {
        try {
            $result = Db::connect()->query("
                SELECT SUM(TABLE_ROWS) as total_rows 
                FROM INFORMATION_SCHEMA.TABLES 
                WHERE TABLE_SCHEMA = DATABASE()
            ");
            return $result[0]['total_rows'] == 0;
        } catch (\Exception $e) {
            throw new \RuntimeException('数据库空状态检查失败: ' . $e->getMessage());
        }
    }
    /**
     * 创建数据库
     */
    protected function createDatabase(array $config, string $dbName): void
    {
        $dsn = sprintf(
            'mysql:host=%s;port=%s',
            $config['hostname'] ?? '127.0.0.1',
            $config['hostport'] ?? 3306
        );
        try {

            $pdo = new \PDO(
                $dsn,
                $config['username'],
                $config['password'],
                [
                    \PDO::ATTR_ERRMODE => \PDO::ERRMODE_EXCEPTION,
                    \PDO::ATTR_DEFAULT_FETCH_MODE => \PDO::FETCH_ASSOC
                ]
            );
            // 检查数据库是否已存在
            $stmt = $pdo->query(
                "SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = '{$dbName}'"
            );

            if ($stmt->rowCount() > 0) {
                throw new \RuntimeException("数据库 '{$dbName}' 已存在");
            }
            // 创建数据库
            $charset = $config['charset'] ?? 'utf8mb4';
            $collation = $config['collation'] ?? 'utf8mb4_general_ci';

            $pdo->exec(
                "CREATE DATABASE `{$dbName}` CHARACTER SET {$charset} COLLATE {$collation}"
            );
            // 验证是否创建成功
            $stmt = $pdo->query(
                "SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = '{$dbName}'"
            );

            if ($stmt->rowCount() === 0) {
                throw new \RuntimeException("数据库 '{$dbName}' 创建验证失败");
            }
        } catch (\PDOException $e) {
            throw new \RuntimeException('数据库操作失败: ' . $e->getMessage());
        }
    }
    /**
     * 创建默认租户（模板租户）
     *
     * install.sql 已写入默认租户 id=1 与种子数据 tenant_id=1，这里做幂等校验
     *
     * @param Output $output 输出对象
     * @return void
     */
    protected function createDefaultTenant(Output $output): void
    {
        $tenant = Db::name('tenant')->where('id', 1)->find();
        if (!$tenant) {
            Db::name('tenant')->insert([
                'id' => 1,
                'code' => 'default',
                'name' => '默认租户',
                'status' => 1,
                'expire_time' => 0,
                'max_user' => 0,
                'create_time' => time(),
                'update_time' => time(),
                'delete_time' => 0,
            ]);
            $output->writeln('<info>✓ 已创建默认租户（code: default）</info>');
        }
    }

    /**
     * 执行SQL文件
     */
    protected function executeSqlFile(Output $output): void
    {
        $sqlFile = app()->getRootPath() . 'sql/install.sql';

        if (!file_exists($sqlFile)) {
            throw new \RuntimeException('未找到SQL文件: ' . $sqlFile);
        }

        $sql = file_get_contents($sqlFile);

        // 按行/状态机切分 SQL，避免注释或字符串中的分号被误切
        $sqlList = $this->splitSqlStatements($sql);

        $output->writeln("\n<comment>正在执行 " . count($sqlList) . " 条SQL语句...</comment>");

        // SQL执行进度
        $sqlTotal = count($sqlList);
        $sqlCurrent = 0;

        Db::startTrans();
        try {
            foreach ($sqlList as $sql) {
                if (!empty($sql)) {
                    Db::execute($sql);
                    $sqlCurrent++;
                    $this->showProgress($output, $sqlCurrent, $sqlTotal, "执行SQL {$sqlCurrent}/{$sqlTotal}");
                }
            }
            Db::commit();
            $output->writeln(""); // 换行
        } catch (\Exception $e) {
            Db::rollback();
            $output->writeln(""); // 换行
            throw new \RuntimeException('SQL执行失败: ' . $e->getMessage());
        }
    }

    /**
     * 切分 SQL 语句，忽略注释与字符串中的分号
     *
     * @param string $sql SQL 文件内容
     * @return array
     */
    protected function splitSqlStatements(string $sql): array
    {
        $statements = [];
        $current = '';
        $inString = false;
        $quote = '';
        $inLineComment = false;
        $inBlockComment = false;
        $len = strlen($sql);

        for ($i = 0; $i < $len; $i++) {
            $char = $sql[$i];
            $next = $i + 1 < $len ? $sql[$i + 1] : '';

            if ($inLineComment) {
                if ($char === "\n") {
                    $inLineComment = false;
                    $current .= $char;
                }
                continue;
            }
            if ($inBlockComment) {
                if ($char === '*' && $next === '/') {
                    $inBlockComment = false;
                    $i++;
                }
                continue;
            }
            if ($inString) {
                $current .= $char;
                if ($char === '\\' && $next !== '') {
                    $current .= $next;
                    $i++;
                    continue;
                }
                if ($char === $quote) {
                    $inString = false;
                }
                continue;
            }

            if ($char === '-' && $next === '-' && ($i + 2 >= $len || $sql[$i + 2] === ' ' || $sql[$i + 2] === "\n" || $sql[$i + 2] === "\r")) {
                $inLineComment = true;
                $i++;
                continue;
            }
            if ($char === '#') {
                $inLineComment = true;
                continue;
            }
            if ($char === '/' && $next === '*') {
                $inBlockComment = true;
                $i++;
                continue;
            }
            if ($char === "'" || $char === '"') {
                $inString = true;
                $quote = $char;
                $current .= $char;
                continue;
            }
            if ($char === ';') {
                $stmt = trim($current);
                if ($stmt !== '') {
                    $statements[] = $stmt;
                }
                $current = '';
                continue;
            }
            $current .= $char;
        }
        $stmt = trim($current);
        if ($stmt !== '') {
            $statements[] = $stmt;
        }
        return $statements;
    }

    /**
     * 验证安装
     */
    protected function verifyInstallation($config): void
    {
        // 检查核心表是否存在
        $requiredTables = ['user', 'role']; 
        $missingTables = [];

        foreach ($requiredTables as $table) {
            try {
                $dbName = $config['prefix'] . $table;
                Db::query("SELECT * FROM `{$dbName}` LIMIT 1");
            } catch (\Exception $e) {
                $missingTables[] = $table;
            }
        }

        if (!empty($missingTables)) {
            throw new \RuntimeException('缺少必要的表: ' . implode(', ', $missingTables));
        }
    }


    /**
     * 生成随机JWT密钥并写入 config/jwt.php
     */
    protected function generateJwtSecret(): void
    {
        $configFile = app()->getRootPath() . 'config/jwt.php';
        $content = file_get_contents($configFile);
        if ($content === false) {
            throw new \RuntimeException('未找到配置文件: ' . $configFile);
        }

        // 生成64位十六进制随机串
        $secret = bin2hex(random_bytes(32));
        $apiSecret = bin2hex(random_bytes(32));

        // 1. 替换 default 段中 secret 
        $content = preg_replace(
            "/env\('JWT_SECRET',\s*'[A-Za-z0-9]*'\)/",
            "env('JWT_SECRET', '{$secret}')",
            $content
        );

        // 2. 替换 api 段 secret
        $content = preg_replace(
            "/env\('JWT_API_SECRET',\s*'[A-Za-z0-9]*'\)/",
            "env('JWT_API_SECRET', '{$apiSecret}')",
            $content
        );

        // 3. 替换 platform 段 secret
        $platformSecret = bin2hex(random_bytes(32));
        $content = preg_replace(
            "/env\('JWT_PLATFORM_SECRET',\s*'[A-Za-z0-9]*'\)/",
            "env('JWT_PLATFORM_SECRET', '{$platformSecret}')",
            $content
        );

        file_put_contents($configFile, $content);

        // 4. 同步写入 .env：如果 .env 中已存在空的 JWT_* 变量，会覆盖 config 中的默认值导致启动报错
        $this->writeJwtSecretToEnv([
            'JWT_SECRET' => $secret,
            'JWT_API_SECRET' => $apiSecret,
            'JWT_PLATFORM_SECRET' => $platformSecret,
        ]);

    }

    /**
     * 将 JWT 密钥写入 .env 文件
     *
     * 已存在的键直接替换整行；不存在的键必须插入到顶层配置段（第一个 [SECTION] 之前），
     * 否则会被解析成最后一个分段的子键，导致 env() 读不到。
     *
     * @param array $secrets 键名 => 密钥值
     * @return void
     */
    protected function writeJwtSecretToEnv(array $secrets): void
    {
        $envFile = app()->getRootPath() . '.env';
        if (!is_file($envFile)) {
            return;
        }
        $envContent = file_get_contents($envFile);
        if ($envContent === false) {
            return;
        }
        $insertPrefix = '';
        foreach ($secrets as $key => $value) {
            // 仅匹配行首空白（不含换行），避免跨行吃掉空行
            $pattern = '/^[ \t]*' . preg_quote($key, '/') . '[ \t]*=[^\n]*$/m';
            if (preg_match($pattern, $envContent)) {
                $envContent = preg_replace($pattern, $key . ' = ' . $value, $envContent, 1);
            } else {
                $insertPrefix .= $key . ' = ' . $value . PHP_EOL;
            }
        }
        if ($insertPrefix !== '') {
            // 找到第一个分段头的行号，把缺失键插入到其上方
            $lines = preg_split('/\r\n|\r|\n/', $envContent);
            $firstSection = null;
            foreach ($lines as $index => $line) {
                if (preg_match('/^[ \t]*\[[^\]]+\][ \t]*$/', $line)) {
                    $firstSection = $index;
                    break;
                }
            }
            if ($firstSection === null) {
                $envContent = rtrim($envContent, "\r\n") . PHP_EOL . $insertPrefix;
            } else {
                array_splice($lines, $firstSection, 0, explode(PHP_EOL, rtrim($insertPrefix, PHP_EOL)));
                $envContent = implode(PHP_EOL, $lines);
            }
        }
        file_put_contents($envFile, $envContent);
    }

    /**
     * 显示进度条
     */
    protected function showProgress(Output $output, $current, $total, $message = '', $barWidth = 50)
    {
        $percent = round(($current / $total) * 100);
        $filled = round(($barWidth * $current) / $total);
        $empty = $barWidth - $filled;

        $bar = str_repeat('=', $filled) . ($current < $total ? '>' : '=') . str_repeat(' ', $empty);
        $output->write(sprintf(
            "\r[%s] %3d%% %s",
            $bar,
            $percent,
            $message
        ));

        if ($current >= $total) {
            $output->writeln('');
        }
    }
}
