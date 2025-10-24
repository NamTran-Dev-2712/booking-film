import TicketForm from '../ticket.form';

const TicketCreate = () => {
  return (
    <div className="flex flex-col items-center justify-around gap-6 p-4 md:p-8">
      {/* title */}
      <h1 className="text-2xl md:text-3xl font-bold tracking-wider text-gray-800">
        Create New Ticket
      </h1>

      <TicketForm />
    </div>
  );
};

export default TicketCreate;
