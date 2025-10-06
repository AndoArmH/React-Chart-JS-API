import React, { useState, useEffect, useRef } from 'react';
import { Bar, Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend);

const ChartComponent = () => {
  const [labels, setLabels] = useState('');
  const [datasets, setDatasets] = useState([]);
  const [chartTitle, setChartTitle] = useState('');
  const [chartData, setChartData] = useState(null);
  const [error, setError] = useState('');
  const chartRef = useRef(null); // Reference to the chart for exporting

  useEffect(() => {
    updateChart();
  }, [labels, datasets, chartTitle]);

  const updateChart = () => {
    const labelsArray = labels.split(',').map(label => label.trim());
    const newDatasets = datasets.map(({ name, data, color, type }) => {
      const dataArray = data.split(',').map(Number);
      if (dataArray.some(isNaN)) {
        setError('All dataset values must be numbers.');
        return null;
      }
      return {
        label: name,
        data: dataArray,
        backgroundColor: type === 'bar' ? color : 'transparent',
        borderColor: type === 'line' ? color : 'transparent',
        borderWidth: type === 'line' ? 2 : 0,
        type: type
      };
    }).filter(Boolean);

    if (newDatasets.length === datasets.length) {
      setError('');
      setChartData({
        labels: labelsArray,
        datasets: newDatasets
      });
    }
  };

  const addBarDataset = () => {
    setDatasets([...datasets, { name: '', data: '', color: 'red', type: 'bar' }]);
  };

  const addLineDataset = () => {
    setDatasets([...datasets, { name: '', data: '', color: 'red', type: 'line' }]);
  };

  const removeDataset = (index) => {
    const newDatasets = [...datasets];
    newDatasets.splice(index, 1);
    setDatasets(newDatasets);
  };

  const updateDataset = (index, field, value) => {
    const newDatasets = [...datasets];
    newDatasets[index][field] = value;
    setDatasets(newDatasets);
  };

  const downloadChart = () => { // Function to export chart as PNG
    if (chartRef.current) {
      const link = document.createElement('a');
      link.download = 'chart.png';
      link.href = chartRef.current.toBase64Image();
      link.click();
    }
  };

  return (
    <>
      <div className="app-container">
        <div className="input-container">
          <input type="text" value={labels} onChange={(e) => setLabels(e.target.value)} placeholder="X-axis labels (comma-separated)" />
          <input type="text" value={chartTitle} onChange={(e) => setChartTitle(e.target.value)} placeholder="Chart Title" />
          <div>
            <button onClick={addBarDataset}>Add Bar Dataset</button>
            <button onClick={addLineDataset}>Add Line Dataset</button>
          </div>
          {datasets.map((dataset, index) => (
            <div key={index}>
              <input type="text" value={dataset.name} onChange={(e) => updateDataset(index, 'name', e.target.value)} placeholder={`Dataset ${index + 1} name`} />
              <input type="text" value={dataset.data} onChange={(e) => updateDataset(index, 'data', e.target.value)} placeholder={`Dataset ${index + 1} values (comma-separated)`} />
              <select value={dataset.color} onChange={(e) => updateDataset(index, 'color', e.target.value)}>
                <option value="red">Red</option>
                <option value="blue">Blue</option>
                <option value="orange">Orange</option>
                <option value="yellow">Yellow</option>  // New color option
                <option value="green">Green</option>   // New color option
                <option value="black">Black</option>   // New color option
                <option value="pink">Pink</option>     // New color option
              </select>
              <button onClick={() => removeDataset(index)}>Remove</button> 
            </div>
          ))}
          {error && <div className="error">{error}</div>}
        </div>
      </div>
      <div className="app-container">
        <div className="chart-display">
          {chartData && (
            <div>
              <Bar
                ref={chartRef} // Store chart reference for exporting
                data={chartData}
                options={{
                  plugins: {
                    title: {
                      display: true,
                      text: chartTitle,
                      font: { size: 20 }
                    },
                    legend: {
                      display: true,
                      position: 'top'
                    },
                    tooltip: {
                      mode: 'index',
                      intersect: false
                    }
                  },
                  scales: {
                    y: {
                      beginAtZero: true
                    }
                  }
                }}
              />
              <button onClick={downloadChart}>Download Chart</button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ChartComponent;