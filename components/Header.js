export default function Header({ name }) {
  return (
    <div className="pointer-events-none fixed right-16 top-16 z-40">
      <span className="text-xl font-semibold underline decoration-wavy md:w-2/3 md:text-4xl">
        {'Hang Chen'}
      </span>
    </div>
  );
}
