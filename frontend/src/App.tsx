import { ChessGame } from "./components/chess-board/ChessGame";

const App = () => {
  return (
    <main className="flex h-screen justify-center items-center">
      <section className="h-fit">
        <ChessGame />
      </section>
    </main>
  );
};

export default App;
