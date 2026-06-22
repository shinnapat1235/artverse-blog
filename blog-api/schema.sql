CREATE DATABASE IF NOT EXISTS artverse_blog
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE artverse_blog;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  username VARCHAR(100) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'user') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY users_username_unique (username),
  KEY users_role_index (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS blogs (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL,
  content LONGTEXT NOT NULL,
  cover_image TEXT NULL,
  status ENUM('published', 'unpublished') NOT NULL DEFAULT 'unpublished',
  view_count INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY blogs_slug_unique (slug),
  KEY blogs_status_created_at_index (status, created_at),
  KEY blogs_view_count_index (view_count)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS blog_images (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  blog_id INT UNSIGNED NOT NULL,
  image_url TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY blog_images_blog_id_index (blog_id),
  CONSTRAINT blog_images_blog_id_fk
    FOREIGN KEY (blog_id) REFERENCES blogs(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS comments (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  blog_id INT UNSIGNED NOT NULL,
  sender_name VARCHAR(120) NOT NULL,
  comment_text TEXT NOT NULL,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY comments_blog_status_index (blog_id, status),
  KEY comments_status_created_at_index (status, created_at),
  CONSTRAINT comments_blog_id_fk
    FOREIGN KEY (blog_id) REFERENCES blogs(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO users (username, password, role)
VALUES ('admin', '123456', 'admin')
ON DUPLICATE KEY UPDATE role = 'admin';