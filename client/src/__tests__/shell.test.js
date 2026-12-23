import React from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import MockAdapter from "axios-mock-adapter";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import api from "../config/axios";
import App from "../App";
import authReducer from "../redux/slices/authSlice";
import themeReducer from "../redux/slices/themeSlice";

// The frame around every page.

jest.mock("@vercel/analytics/react", () => ({ Analytics: () => null }), {
  virtual: true,
});

let mock;

const openApp = (path) => {
  window.history.pushState({}, "", path);
  mock = new MockAdapter(api);
  mock.onGet("/api/auth/me").reply(401);
  render(
    <Provider
      store={configureStore({
        reducer: { auth: authReducer, theme: themeReducer },
      })}
    >
      <App />
    </Provider>,
  );
};

beforeEach(() => {
  localStorage.clear();
  window.scrollTo = jest.fn();
});

afterEach(() => {
  cleanup();
  mock.restore();
  jest.restoreAllMocks();
});

test("the app opens when the browser blocks storage", async () => {
  const blocked = () => {
    throw new Error("blocked");
  };
  jest.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
  jest.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);

  openApp("/login");

  expect(
    await screen.findByRole("heading", { level: 1, name: "Log in" }),
  ).toBeInTheDocument();
});

test("the landing page is never covered by the cookie message", async () => {
  openApp("/");
  expect(
    await screen.findByRole("heading", { level: 1, name: /stay consistent/ }),
  ).toBeInTheDocument();
  expect(screen.queryByRole("region", { name: "Cookies" })).toBeNull();

  cleanup();
  openApp("/privacy");
  expect(await screen.findByRole("region", { name: "Cookies" })).toBeVisible();
});

test("the last page is remembered with its query, but not privacy or an unknown page", async () => {
  openApp("/privacy");
  await screen.findByRole("heading", { level: 1 });
  cleanup();
  openApp("/no-such-page");
  await screen.findByRole("heading", { level: 1 });
  expect(localStorage.getItem("lastRoute.v1")).toBeNull();
  cleanup();

  openApp("/submit?week=w1");
  await waitFor(() =>
    expect(localStorage.getItem("lastRoute.v1")).toBe("/submit?week=w1"),
  );
});
