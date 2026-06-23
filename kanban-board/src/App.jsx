import { SocketProvider } from "./context/SocketContext";
import { BoardProvider } from "./context/BoardContext";
import Header from "./components/Header";
import Board from "./components/Board";

export default function App() {
  return (
    <SocketProvider>
      <BoardProvider>
        <div className="flex flex-col h-screen overflow-hidden">
          <Header />
          <Board />
        </div>
      </BoardProvider>
    </SocketProvider>
  );
}
