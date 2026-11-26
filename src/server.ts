import app from "./app";
import config from "./config";

const main = async () => {
  app.listen(config.port, () =>
    console.log(`The express server is running on PORT: ${config.port}`),
  );
};
main();