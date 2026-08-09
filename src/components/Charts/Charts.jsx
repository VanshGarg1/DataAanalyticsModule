import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';
import './Charts.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

const Charts = ({ data, masters, transactionType }) => {
  const prepareCharts = () => {
    if (!data || data.length === 0) return null;

    // Group by product for bar chart
    const productMap = {};
    data.forEach(item => {
      const key = item.productPartNo || 'Unknown';
      if (!productMap[key]) {
        productMap[key] = {
          qty: 0,
          amount: 0
        };
      }
      productMap[key].qty += item.qty || 0;
      productMap[key].amount += (item.qty || 0) * (item.unitRate || 0);
    });

    const productLabels = Object.keys(productMap).slice(0, 10);
    const productQtyData = productLabels.map(key => productMap[key].qty);
    const productAmountData = productLabels.map(key => productMap[key].amount);

    // Group by city for pie chart
    const cityMap = {};
    data.forEach(item => {
      const city = item.sellerCity || 'Unknown';
      if (!cityMap[city]) cityMap[city] = 0;
      cityMap[city] += (item.qty || 0) * (item.unitRate || 0);
    });

    const cityLabels = Object.keys(cityMap).slice(0, 8);
    const cityAmountData = cityLabels.map(key => cityMap[key]);

    // Monthly trend data
    const monthlyMap = {};
    data.forEach(item => {
      if (item.date) {
        const date = new Date(item.date);
        const month = date.toLocaleString('default', { month: 'short' });
        const year = date.getFullYear();
        const key = `${month} ${year}`;
        if (!monthlyMap[key]) monthlyMap[key] = 0;
        monthlyMap[key] += (item.qty || 0) * (item.unitRate || 0);
      }
    });

    const monthLabels = Object.keys(monthlyMap).slice(0, 12);
    const monthAmountData = monthLabels.map(key => monthlyMap[key]);

    return {
      product: { labels: productLabels, qty: productQtyData, amount: productAmountData },
      city: { labels: cityLabels, amount: cityAmountData },
      monthly: { labels: monthLabels, amount: monthAmountData }
    };
  };

  const chartData = prepareCharts();
  if (!chartData) return null;

  const barChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: `Top Products by ${transactionType === 'sale' ? 'Sales' : 'Purchases'}`
      }
    }
  };

  const barData = {
    labels: chartData.product.labels,
    datasets: [
      {
        label: 'Quantity',
        data: chartData.product.qty,
        backgroundColor: 'rgba(52, 152, 219, 0.6)',
        borderColor: 'rgba(52, 152, 219, 1)',
        borderWidth: 1
      },
      {
        label: 'Amount (₹)',
        data: chartData.product.amount,
        backgroundColor: 'rgba(46, 204, 113, 0.6)',
        borderColor: 'rgba(46, 204, 113, 1)',
        borderWidth: 1
      }
    ]
  };

  const pieData = {
    labels: chartData.city.labels,
    datasets: [
      {
        label: 'Amount by City',
        data: chartData.city.amount,
        backgroundColor: [
          'rgba(52, 152, 219, 0.8)',
          'rgba(46, 204, 113, 0.8)',
          'rgba(231, 76, 60, 0.8)',
          'rgba(241, 196, 15, 0.8)',
          'rgba(155, 89, 182, 0.8)',
          'rgba(26, 188, 156, 0.8)',
          'rgba(230, 126, 34, 0.8)',
          'rgba(149, 165, 166, 0.8)'
        ],
        borderWidth: 1
      }
    ]
  };

  const lineData = {
    labels: chartData.monthly.labels,
    datasets: [
      {
        label: 'Monthly Trend',
        data: chartData.monthly.amount,
        borderColor: 'rgba(52, 152, 219, 1)',
        backgroundColor: 'rgba(52, 152, 219, 0.2)',
        tension: 0.3,
        fill: true
      }
    ]
  };

  const lineOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: `Monthly ${transactionType === 'sale' ? 'Sales' : 'Purchases'} Trend`
      }
    }
  };

  return (
    <div className="charts-container">
      <div className="chart-grid">
        <div className="chart-item chart-full">
          <Bar data={barData} options={barChartOptions} />
        </div>
        <div className="chart-item">
          <Pie data={pieData} options={{
            responsive: true,
            plugins: {
              legend: {
                position: 'right',
              },
              title: {
                display: true,
                text: 'Distribution by City'
              }
            }
          }} />
        </div>
        <div className="chart-item">
          <Line data={lineData} options={lineOptions} />
        </div>
      </div>
    </div>
  );
};

export default Charts;