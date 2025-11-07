const ActivityTable = ({
    donors,
    ngos,
  }: {
    donors: { name: string; donationCount: number }[];
    ngos: { name: string; claimCount: number }[];
  }) => {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-semibold mb-2">Top Donors</h3>
          <ul className="space-y-2">
            {donors.map((donor, idx) => (
              <li key={idx} className="flex justify-between border-b pb-1">
                <span>{donor.name}</span>
                <span className="text-muted-foreground">{donor.donationCount}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-2">Top NGOs</h3>
          <ul className="space-y-2">
            {ngos.map((ngo, idx) => (
              <li key={idx} className="flex justify-between border-b pb-1">
                <span>{ngo.name}</span>
                <span className="text-muted-foreground">{ngo.claimCount}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  };
  
  export default ActivityTable;