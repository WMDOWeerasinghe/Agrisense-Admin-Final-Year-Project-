const TableCard = ({ title, headers, data, columns }) => {
  return (
    <div className="table-card">
      <div className="card-header-row">
        <h3>{title}</h3>
        <button className="primary-outline-btn">View All</button>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              {headers.map((header) => (
                <th key={header}>{header}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {data.map((row) => (
              <tr key={row.id}>
                {columns.map((column) => (
                  <td key={column}>{row[column]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TableCard;