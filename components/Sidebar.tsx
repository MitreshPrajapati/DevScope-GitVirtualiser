export default function Sidebar() {
  return (
    <aside className="flex flex-col items-center gap-y-1 border-r-2 border-blue-100 bg-slate-800 h-dvh max-w-[250px]">
      <div className="flex flex-col py-2 px-4 w-full">
        <p className="text-lg">DevStats</p>
        <p className="text-base text-cyan-200">GitHub Intelligence</p>
      </div>
      <hr className="border border-b w-full" />

      <nav className="flex flex-col gap-y-1 px-4 w-full text-left">
        <li
          key={1}
          className="text-slate-50 text-lg py-2 rounded hover:bg-slate-600 list-none"
        >
          Repository
        </li>
        <li
          key={2}
          className="text-slate-50 text-lg py-2 rounded hover:bg-slate-600 list-none"
        >
          Users
        </li>
        <li
          key={3}
          className="text-slate-50 text-lg py-2 rounded hover:bg-slate-600 list-none"
        >
          Favourites
        </li>
      </nav>
    </aside>
  );
}
