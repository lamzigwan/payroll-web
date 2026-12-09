import { ElLoading } from "element-plus";
import "element-plus/es/components/loading/style/css";
import "element-plus/es/components/message/style/css";
import { createApp } from "vue";
import App from "./App.vue";
import "./styles/main.scss";

const app = createApp(App);
app.use(ElLoading);
app.mount("#app");
