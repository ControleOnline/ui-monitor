import MonitorStatusPage from "../pages/status";

const monitorRoutes = [
  {
    name: "MonitorStatusPage",
    component: MonitorStatusPage,
    path: "status",
    options: {
      headerShown: false,
      headerBackVisible: false,
      showBottomToolBar: false,
      showCompanyFilter: false,
      title: "Status dos serviços",
    },
  },
];

export default monitorRoutes;
