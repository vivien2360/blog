import mysql from 'mysql2/promise';

const createDatabase = async () => {
  try {
    // Create a connection without database selected
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'vivien@2005'
    });

    // Create database if it doesn't exist
    await connection.query('CREATE DATABASE IF NOT EXISTS blog_app');
    console.log('Database blog_app created or already exists');

    await connection.end();
  } catch (err) {
    console.error('Error creating database:', err);
    process.exit(1);
  }
};

createDatabase();