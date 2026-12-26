import App from "./app.js";
import dataBaseConnect from "./src/db/dataBaseConnect.js";

try {
  dataBaseConnect();
  console.log('This part introduce from try error');
} catch (error) {
  console.log('This error genrate for index connection', error);
}


App.listen(process.env.PORT || 4000, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});