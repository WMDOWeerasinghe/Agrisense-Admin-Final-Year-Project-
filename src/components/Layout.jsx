import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

const Layout = ({ title, subtitle, children }) => {
  return (
    <div className="admin-layout">
      <Sidebar />

      <div className="main-area">
        <Topbar title={title} subtitle={subtitle} />
        <main className="content-area">{children}</main>
      </div>
    </div>
  );
};

export default Layout;