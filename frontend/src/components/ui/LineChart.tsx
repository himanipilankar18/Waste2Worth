import { Line } from "react-chartjs-2";
import { Chart as ChartJS, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend } from "chart.js";

ChartJS.register(LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend);

const LineChart = ({ data }: { data: { month: string; donations: number }[] }) => {
  const chartData = {
    labels: data.map((d) => d.month),
    datasets: [
      {
        label: "Donations",
        data: data.map((d) => d.donations),
        borderColor: "#3b82f6",
        backgroundColor: "rgba(59, 130, 246, 0.2)",
        fill: true,
        tension: 0.4,
      },
    ],
  };

  return <Line data={chartData} />;
};

export default LineChart;