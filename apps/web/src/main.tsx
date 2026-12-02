import { createRoot } from "react-dom/client";
import "./style.css";

const App = () => (
  <main>
    <h1>Quartr assessment</h1>
  </main>
);

createRoot(document.getElementById("app")!).render(<App />);
