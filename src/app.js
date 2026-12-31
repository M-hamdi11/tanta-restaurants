import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import express from "express";
import "dotenv/config";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import morgan from "morgan";

import { db_connection } from "./db_connection/connection.js";
import { Global_err } from "./middlewares/globalerr.js";
import { AppError } from "./utils/AppError.js";
import restaurantRouter from "./modules/restaurant/restaurant_router.js";
import categoryRouter from "./modules/category/category_router.js";
import itemRouter from "./modules/item/item_router.js";
import orderRouter from "./modules/order/order_router.js";
import cuisineCategoryRouter from "./modules/cuisine_category/cuisine_category_router.js";
import offerRouter from "./modules/offer/offer_router.js";
import activeOfferRouter from "./modules/offer/active_offer_router.js";

const app = express();
const port = process.env.PORT || 3000;

const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(cors());
app.use(compression());
app.use(morgan("dev"));
app.use(express.json());
app.use("/images", express.static(path.resolve(__dirname, "../public/images")));

app.get("/health", (req, res) => {
  res.status(200).json({ success: true, status: "ok" });
});

app.use(async (req, res, next) => {
  try {
    await db_connection();
    next();
  } catch (error) {
    next(error);
  }
});

app.use("/restaurants/:restaurantId/orders", orderRouter);
app.use("/restaurants/:restaurantId/offers", offerRouter);
app.use("/offers", activeOfferRouter);
app.use("/restaurants", restaurantRouter);
app.use("/cuisine-categories", cuisineCategoryRouter);
app.use("/categories", categoryRouter);
app.use("/items", itemRouter);

app.use((req, res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
});

app.use(Global_err);

const isDirectRun =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectRun) {
  await db_connection();
  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}

export default app;
