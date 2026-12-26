<?php
declare(strict_types=1);

// CLI-only, idempotent script to seed the initial ADMIN account (SRS FR-007, NFR-004, NFR-006).
if (PHP_SAPI !== 'cli') {
    fwrite(STDERR, "This script must be run from the command line.\n");
    exit(1);
}

require_once __DIR__ . '/../src/Database.php';

$configFile = getenv('INDOFRIENDLY_CONFIG') ?: __DIR__ . '/../config/config.php';
if (!is_file($configFile)) {
    fwrite(STDERR, "Config file not found: {$configFile}\n");
    exit(1);
}

$config = require $configFile;
if (!isset($config['db']) || !is_array($config['db'])) {
    fwrite(STDERR, "Invalid database configuration.\n");
    exit(1);
}

$email    = trim((string) (getenv('ADMIN_EMAIL') ?: 'admin@indofriendly.local'));
$name     = trim((string) (getenv('ADMIN_NAME') ?: 'IndoFriendly Admin'));
$password = (string) (getenv('ADMIN_PASSWORD') ?: 'Admin1234!');

if ($email === '' || $name === '' || $password === '') {
    fwrite(STDERR, "Admin email, name, and password must not be empty.\n");
    exit(1);
}

try {
    $pdo = Database::connect($config['db']);

    $checkStmt = $pdo->prepare('SELECT id, role FROM users WHERE email = :email LIMIT 1');
    $checkStmt->execute([':email' => $email]);
    $existing = $checkStmt->fetch();

    if ($existing !== false) {
        fwrite(STDOUT, "Admin account already exists for {$email} (id={$existing['id']}, role={$existing['role']}). Skipping.\n");
        exit(0);
    }

    $passwordHash = password_hash($password, PASSWORD_BCRYPT);
    if ($passwordHash === false) {
        fwrite(STDERR, "Failed to hash admin password.\n");
        exit(1);
    }

    $insertStmt = $pdo->prepare(
        'INSERT INTO users (name, email, password_hash, role, home_country, created_at, updated_at)
         VALUES (:name, :email, :password_hash, :role, NULL, NOW(), NOW())'
    );
    $insertStmt->execute([
        ':name'          => $name,
        ':email'         => $email,
        ':password_hash' => $passwordHash,
        ':role'          => 'ADMIN',
    ]);

    $id = (int) $pdo->lastInsertId();
    fwrite(STDOUT, "Seeded ADMIN account for {$email} (id={$id}).\n");
    exit(0);
} catch (Throwable $e) {
    fwrite(STDERR, "Error seeding admin account: " . $e->getMessage() . "\n");
    exit(1);
}
