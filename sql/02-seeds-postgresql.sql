-- Seeds para PostgreSQL
-- crear roles
INSERT INTO roles (name, description) VALUES
  ('admin', 'Administrador con todos los permisos'),
  ('user',  'Usuario registrado'),
  ('guest', 'Acceso limitado');

-- crear admin usuario con hash bcrypt para password 'admin123'
-- Hash generado: $2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj5hBBxmHW2G
INSERT INTO users (email, email_lower, password_hash, full_name)
VALUES ('admin@example.com', 'admin@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj5hBBxmHW2G', 'Admin User');

-- asignar role admin 
INSERT INTO user_roles (user_id, role_id)
SELECT id, (SELECT id FROM roles WHERE name='admin') FROM users WHERE email='admin@example.com';