CREATE TABLE fishery_harvests (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    pool_cycle_id INT UNSIGNED NOT NULL,
    category ENUM('besar', 'salai', 'langsir') NOT NULL,
    harvest_date DATE NOT NULL,
    name VARCHAR(100) NOT NULL,
    scale_count INT NOT NULL DEFAULT 0 COMMENT 'Jumlah Timbang (1 timbang = x kg)',
    extra_kg INT NOT NULL DEFAULT 0 COMMENT 'penggenap di luar timbangan',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL DEFAULT NULL,
    FOREIGN KEY (pool_cycle_id) REFERENCES fishery_pool_cycles(id)
);