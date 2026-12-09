import ElementPlus from "element-plus";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import "element-plus/dist/index.css";
import { createApp } from "vue";
import App from "./App.vue";
import "./styles/main.scss";

const app = createApp(App);
app.use(ElementPlus, { locale: zhCn });
app.mount("#app");
