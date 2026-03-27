import pkg from "pg";
const { Pool } = pkg;

const pool = new Pool({
  user: "sidd",
  password: "5033",
  host: "localhost",
  port: 5432,
  database: "split_todo",
});

export default {
  query: (text: string, params?: any[]) => pool.query(text, params),
};
