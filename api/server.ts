import { app } from "./src/app";
import { env } from "./src/config/env";

app.listen(env.PORT, () => {
  console.log(`API no ar em http://localhost:${env.PORT}`);
});
