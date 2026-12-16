import InterfaceForm from "./components/InterfaceForm";

export default function Home() {
  return (
    // clip, not hidden: overflow-x-hidden makes <main> a scroll container and
    // silently disables position: sticky for the input panel.
    <main className="min-h-screen overflow-x-clip">
      <InterfaceForm />
    </main>
  );
}
