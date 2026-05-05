CREATE TABLE IF NOT EXISTS users(
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100) UNIQUE,
    password VARCHAR(100),
    department VARCHAR(100),
    role ENUM('user','admin') DEFAULT 'user'
);

CREATE TABLE IF NOT EXISTS events(
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    description TEXT,
    date_time DATETIME,
    venue VARCHAR(100),
    price DECIMAL(10,2),
    total_tickets INT,
    available_tickets INT
);

CREATE TABLE IF NOT EXISTS bookings(
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    event_id INT,
    tickets INT,
    total_amount DECIMAL(10,2),
    ticket_id VARCHAR(100),
    status ENUM('booked','cancel_requested','cancelled') DEFAULT 'booked',
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (event_id) REFERENCES events(id)
);
