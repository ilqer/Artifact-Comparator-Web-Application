INSERT INTO users (id, username, password, email, full_name, role, active, created_at, updated_at)
VALUES (1, 'efe', '$2a$10$8uZH1zsWskG8Lhrw.P5qhe3CnLxuww7RBHKo/VuMfiFiugGK7TQru', 'efe@admin.com', 'Efe Admin', 'ADMIN', true, NOW(), NOW())
ON CONFLICT (username) DO NOTHING;
