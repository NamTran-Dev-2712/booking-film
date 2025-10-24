import ActorForm from '../actor.form';

const ActorCreate = () => {
  return (
    <div className="flex flex-col items-center justify-around gap-6 p-4 md:p-8">
      {/* title */}
      <h1 className="text-2xl md:text-3xl font-bold tracking-wider text-gray-800">
        Create New Actor
      </h1>

      <ActorForm />
    </div>
  );
};

export default ActorCreate;
