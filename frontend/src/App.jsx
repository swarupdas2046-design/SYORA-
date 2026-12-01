import Home from "./features/home/pages/Home";
import Player from "./features/home/components/Player";

const App = () => (
  <main className="min-h-screen bg-[#0d0d0f] px-4 py-8 text-white sm:px-6 sm:py-12">
    <div className="mx-auto max-w-5xl">
      <header className="mb-9 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-300 text-lg font-bold text-[#17131d]">
          S
        </div>
        <div>
          <p className="text-sm font-semibold tracking-wide">SYORA</p>
          <p className="text-xs text-white/45">Music for how you feel</p>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start">
        <Home />
        <Player />
      </div>
    </div>
  </main>
);

export default App;
