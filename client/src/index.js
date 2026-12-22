import React from "react";
import ReactDOM from "react-dom/client";
import { matchPath } from "react-router-dom";
import { Provider } from "react-redux";
import "@fontsource-variable/lexend";
import "./index.css";
import App from "./App";
import store from "./redux/store/store";
import { routes } from "./routes";

const start = () =>
  ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <Provider store={store}>
        <App />
      </Provider>
    </React.StrictMode>,
  );

// The page already shows the HTML made at build time. Waiting for this page's
// code keeps it on screen, instead of a flash of the loading state.
const current = routes.find(({ path }) =>
  matchPath(path, window.location.pathname),
);

current.Page.preload().then(start, start);
