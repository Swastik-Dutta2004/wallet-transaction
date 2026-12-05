import "dotenv/config";

import app from "./src/app";
import connectDB from "./src/config/db";
import { migrateLegacyAuthUsers } from "./src/services/better-auth-migration";

const PORT = Number(process.env.PORT) || 5000;

const startServer = async (): Promise<void> => {
  try {
    await connectDB();
    await migrateLegacyAuthUsers();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Running on ${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
};

startServer();