import { createBrowserRouter } from "react-router";
import Root from "./Root/Root";
import SignUp from "./Pages/SignUp";
import Login from "./Pages/Login";
import Home from "./Pages/Home/Home";
import Profile from "./Pages/Profile/Profile";
import Map from "./Pages/Location/Location";
import PrivateRoute from "./PrivateRoute/PrivateRoute";
import RouteHistory from "./Pages/RouteHistory/RouteHistory";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <PrivateRoute><Root></Root></PrivateRoute>,
    children: [
      {
        index: true,
        Component: Home
      },
      {
        path: "/location",
        Component: Map
      },
      {
        path: "/profile",
        Component: Profile
      }
    ]
  },
  {
    path: "sign-up",
    Component: SignUp
  },
  {
    path: "login",
    Component: Login
  },
  {
    path: "/history",
    element: <PrivateRoute><RouteHistory /></PrivateRoute>
  }
]);