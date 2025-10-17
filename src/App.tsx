import React, { useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import {
  Upload,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
} from 'lucide-react';

const QualityWatch = () => {
  const [data, setData] = useState([]);
  const [chartType, setChartType] = useState('xbar-r');
  const [manualInput, setManualInput] = useState('');
  const [sampleSize, setSampleSize] = useState(5);
  const [specifications, setSpecifications] = useState({ lsl: '', usl: '' });

  const loadSampleData = () => {
    const sampleData = [
      [10.2, 10.5, 10.3, 10.4, 10.1],
      [10.3, 10.4, 10.2, 10.5, 10.3],
      [10.1, 10.3, 10.4, 10.2, 10.5],
      [10.4, 10.3, 10.5, 10.4, 10.2],
      [10.2, 10.4, 10.3, 10.1, 10.4],
      [10.5, 10.3, 10.4, 10.2, 10.3],
      [10.3, 10.5, 10.2, 10.4, 10.1],
      [10.4, 10.2, 10.3, 10.5, 10.4],
      [10.1, 10.4, 10.5, 10.3, 10.2],
      [10.3, 10.2, 10.4, 10.1, 10.5],
      [10.2, 10.3, 10.1, 10.4, 10.3],
      [10.4, 10.5, 10.3, 10.2, 10.4],
      [10.3, 10.1, 10.4, 10.5, 10.2],
      [10.5, 10.4, 10.2, 10.3, 10.1],
      [10.2, 10.3, 10.5, 10.4, 10.3],
      [10.4, 10.2, 10.3, 10.1, 10.5],
      [10.1, 10.5, 10.4, 10.3, 10.2],
      [10.3, 10.4, 10.2, 10.5, 10.4],
      [10.5, 10.3, 10.1, 10.2, 10.3],
      [10.2, 10.4, 10.3, 10.4, 10.1],
    ];
    setData(sampleData);
    setSampleSize(5);
    setSpecifications({ lsl: '9.8', usl: '10.7' });
    setManualInput(
      '10.2, 10.5, 10.3, 10.4, 10.1\n10.3, 10.4, 10.2, 10.5, 10.3\n10.1, 10.3, 10.4, 10.2, 10.5\n10.4, 10.3, 10.5, 10.4, 10.2\n10.2, 10.4, 10.3, 10.1, 10.4\n10.5, 10.3, 10.4, 10.2, 10.3\n10.3, 10.5, 10.2, 10.4, 10.1\n10.4, 10.2, 10.3, 10.5, 10.4\n10.1, 10.4, 10.5, 10.3, 10.2\n10.3, 10.2, 10.4, 10.1, 10.5\n10.2, 10.3, 10.1, 10.4, 10.3\n10.4, 10.5, 10.3, 10.2, 10.4\n10.3, 10.1, 10.4, 10.5, 10.2\n10.5, 10.4, 10.2, 10.3, 10.1\n10.2, 10.3, 10.5, 10.4, 10.3\n10.4, 10.2, 10.3, 10.1, 10.5\n10.1, 10.5, 10.4, 10.3, 10.2\n10.3, 10.4, 10.2, 10.5, 10.4\n10.5, 10.3, 10.1, 10.2, 10.3\n10.2, 10.4, 10.3, 10.4, 10.1'
    );
  };

  const processManualInput = () => {
    const lines = manualInput.trim().split('\n');
    const processedData = lines
      .map((line) => {
        let values = line.split(',').map((val) => val.trim());
        if (values.length === 1) {
          values = line.split('\t');
        }
        if (values.length === 1) {
          values = line.split(/\s+/);
        }
        return values
          .map((val) => parseFloat(val.trim()))
          .filter((val) => !isNaN(val));
      })
      .filter((sample) => sample.length > 0);

    if (processedData.length > 0) {
      setData(processedData);
      setSampleSize(processedData[0].length);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setManualInput(text);

      const lines = text.trim().split('\n');
      const processedData = lines
        .map((line) => {
          let values = line.split(',').map((val) => val.trim());
          if (values.length === 1) {
            values = line.split('\t');
          }
          if (values.length === 1) {
            values = line.split(/\s+/);
          }
          return values
            .map((val) => parseFloat(val.trim()))
            .filter((val) => !isNaN(val));
        })
        .filter((sample) => sample.length > 0);

      if (processedData.length > 0) {
        setData(processedData);
        setSampleSize(processedData[0].length);
      }
    };
    reader.readAsText(file);
  };

  const clearAll = () => {
    setData([]);
    setManualInput('');
    setSpecifications({ lsl: '', usl: '' });
    setSampleSize(5);
  };

  const calculateStats = () => {
    if (data.length === 0) return null;

    const means = data.map(
      (sample) => sample.reduce((a, b) => a + b, 0) / sample.length
    );
    const ranges = data.map(
      (sample) => Math.max(...sample) - Math.min(...sample)
    );
    const stdevs = data.map((sample) => {
      const mean = sample.reduce((a, b) => a + b, 0) / sample.length;
      const squaredDiffs = sample.map((x) => Math.pow(x - mean, 2));
      return Math.sqrt(
        squaredDiffs.reduce((a, b) => a + b, 0) / (sample.length - 1)
      );
    });

    const xBarBar = means.reduce((a, b) => a + b, 0) / means.length;
    const rBar = ranges.reduce((a, b) => a + b, 0) / ranges.length;
    const sBar = stdevs.reduce((a, b) => a + b, 0) / stdevs.length;

    const d2 = {
      2: 1.128,
      3: 1.693,
      4: 2.059,
      5: 2.326,
      6: 2.534,
      7: 2.704,
      8: 2.847,
      9: 2.97,
      10: 3.078,
    };
    const A2 = {
      2: 1.88,
      3: 1.023,
      4: 0.729,
      5: 0.577,
      6: 0.483,
      7: 0.419,
      8: 0.373,
      9: 0.337,
      10: 0.308,
    };
    const D3 = {
      2: 0,
      3: 0,
      4: 0,
      5: 0,
      6: 0,
      7: 0.076,
      8: 0.136,
      9: 0.184,
      10: 0.223,
    };
    const D4 = {
      2: 3.267,
      3: 2.574,
      4: 2.282,
      5: 2.114,
      6: 2.004,
      7: 1.924,
      8: 1.864,
      9: 1.816,
      10: 1.777,
    };
    const B3 = {
      2: 0,
      3: 0,
      4: 0,
      5: 0,
      6: 0.03,
      7: 0.118,
      8: 0.185,
      9: 0.239,
      10: 0.284,
    };
    const B4 = {
      2: 3.267,
      3: 2.568,
      4: 2.266,
      5: 2.089,
      6: 1.97,
      7: 1.882,
      8: 1.815,
      9: 1.761,
      10: 1.716,
    };
    const A3 = {
      2: 2.659,
      3: 1.954,
      4: 1.628,
      5: 1.427,
      6: 1.287,
      7: 1.182,
      8: 1.099,
      9: 1.032,
      10: 0.975,
    };

    const n = Math.min(Math.max(sampleSize, 2), 10);

    const uclXBar = xBarBar + A2[n] * rBar;
    const lclXBar = xBarBar - A2[n] * rBar;
    const uclR = D4[n] * rBar;
    const lclR = D3[n] * rBar;
    const uclXBarS = xBarBar + A3[n] * sBar;
    const lclXBarS = xBarBar - A3[n] * sBar;
    const uclS = B4[n] * sBar;
    const lclS = B3[n] * sBar;

    let processCapability = null;
    if (specifications.lsl && specifications.usl) {
      const LSL = parseFloat(specifications.lsl);
      const USL = parseFloat(specifications.usl);
      const allData = data.flat();
      const overallMean = allData.reduce((a, b) => a + b, 0) / allData.length;
      const overallStdev = Math.sqrt(
        allData
          .map((x) => Math.pow(x - overallMean, 2))
          .reduce((a, b) => a + b, 0) /
          (allData.length - 1)
      );
      const sigma = rBar / d2[n];
      const Cp = (USL - LSL) / (6 * sigma);
      const Cpk = Math.min(
        (USL - overallMean) / (3 * sigma),
        (overallMean - LSL) / (3 * sigma)
      );
      const Pp = (USL - LSL) / (6 * overallStdev);
      const Ppk = Math.min(
        (USL - overallMean) / (3 * overallStdev),
        (overallMean - LSL) / (3 * overallStdev)
      );
      processCapability = { Cp, Cpk, Pp, Ppk, LSL, USL };
    }

    return {
      means,
      ranges,
      stdevs,
      xBarBar,
      rBar,
      sBar,
      uclXBar,
      lclXBar,
      uclR,
      lclR,
      uclXBarS,
      lclXBarS,
      uclS,
      lclS,
      processCapability,
    };
  };

  const checkOutOfControl = (value, ucl, lcl, centerLine) => {
    if (value > ucl || value < lcl) return 'danger';
    if (Math.abs(value - centerLine) > (ucl - centerLine) * 0.66)
      return 'warning';
    return 'normal';
  };

  const stats = calculateStats();

  const chartData = stats
    ? data.map((sample, idx) => ({
        sample: idx + 1,
        mean: stats.means[idx],
        range: stats.ranges[idx],
        stdev: stats.stdevs[idx],
        meanStatus:
          chartType === 'xbar-r'
            ? checkOutOfControl(
                stats.means[idx],
                stats.uclXBar,
                stats.lclXBar,
                stats.xBarBar
              )
            : checkOutOfControl(
                stats.means[idx],
                stats.uclXBarS,
                stats.lclXBarS,
                stats.xBarBar
              ),
        rangeStatus: checkOutOfControl(
          stats.ranges[idx],
          stats.uclR,
          stats.lclR,
          stats.rBar
        ),
        stdevStatus: checkOutOfControl(
          stats.stdevs[idx],
          stats.uclS,
          stats.lclS,
          stats.sBar
        ),
      }))
    : [];

  const outOfControlCount = chartData.filter(
    (d) =>
      d.meanStatus === 'danger' ||
      (chartType === 'xbar-r'
        ? d.rangeStatus === 'danger'
        : d.stdevStatus === 'danger')
  ).length;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.headerLeft}>
            <BarChart3 style={{ ...styles.icon, color: '#84cc16' }} />
            <div>
              <h1 style={styles.title}>QualityWatch</h1>
              <p style={styles.subtitle}>
                Control Estadístico de Procesos • Universidad del Magdalena
              </p>
            </div>
          </div>
          <div style={styles.headerRight}>
            <p style={styles.program}>Ingeniería Industrial</p>
            <p style={styles.team}>Equipo QualityWatch</p>
          </div>
        </div>
      </div>

      <div style={styles.mainContent}>
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>
            <Upload style={styles.iconSmall} />
            Panel de Control
          </h2>

          <div style={styles.grid}>
            <div>
              <label style={styles.label}>
                Ingrese datos (cada línea = muestra, valores separados por
                comas):
              </label>
              <textarea
                style={styles.textarea}
                rows={6}
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="10.2, 10.5, 10.3, 10.4, 10.1&#10;10.3, 10.4, 10.2, 10.5, 10.3&#10;..."
              />
              <div style={styles.buttonGroup}>
                <button
                  onClick={processManualInput}
                  style={styles.buttonPrimary}
                >
                  Cargar Datos
                </button>
                <button onClick={loadSampleData} style={styles.buttonSecondary}>
                  Datos de Ejemplo
                </button>
                <button onClick={clearAll} style={styles.buttonDanger}>
                  🗑️ Limpiar
                </button>
              </div>

              <div
                style={{
                  marginTop: '16px',
                  padding: '16px',
                  background: '#f0f9ff',
                  borderRadius: '8px',
                  border: '2px dashed #0ea5e9',
                }}
              >
                <label
                  style={{
                    ...styles.label,
                    marginBottom: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <Upload
                    style={{ width: '20px', height: '20px', color: '#0ea5e9' }}
                  />
                  <span
                    style={{
                      color: '#0369a1',
                      fontSize: '16px',
                      fontWeight: '600',
                    }}
                  >
                    📁 O cargar archivo CSV:
                  </span>
                </label>
                <input
                  type="file"
                  accept=".csv,.txt"
                  onChange={handleFileUpload}
                  style={styles.fileInput}
                />
                <p
                  style={{
                    fontSize: '13px',
                    color: '#64748b',
                    margin: '12px 0 0 0',
                    lineHeight: '1.5',
                  }}
                >
                  💡 <strong>Tip:</strong> Guarda tu archivo Excel como CSV
                  (.csv) y súbelo aquí.
                  <br />
                  📊 Acepta separadores: comas, tabulaciones o espacios.
                </p>
              </div>
            </div>

            <div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Tipo de Gráfico:</label>
                <select
                  value={chartType}
                  onChange={(e) => setChartType(e.target.value)}
                  style={styles.select}
                >
                  <option value="xbar-r">Gráficos X̅-R (Media y Rango)</option>
                  <option value="xbar-s">
                    Gráficos X̅-S (Media y Desviación)
                  </option>
                </select>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Tamaño de Muestra (n):</label>
                <input
                  type="number"
                  min="2"
                  max="10"
                  value={sampleSize}
                  onChange={(e) => setSampleSize(parseInt(e.target.value))}
                  style={styles.input}
                />
              </div>

              <div style={styles.gridTwo}>
                <div>
                  <label style={styles.label}>LSL:</label>
                  <input
                    type="number"
                    step="0.1"
                    value={specifications.lsl}
                    onChange={(e) =>
                      setSpecifications({
                        ...specifications,
                        lsl: e.target.value,
                      })
                    }
                    style={styles.input}
                    placeholder="9.8"
                  />
                </div>
                <div>
                  <label style={styles.label}>USL:</label>
                  <input
                    type="number"
                    step="0.1"
                    value={specifications.usl}
                    onChange={(e) =>
                      setSpecifications({
                        ...specifications,
                        usl: e.target.value,
                      })
                    }
                    style={styles.input}
                    placeholder="10.7"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {data.length > 0 && (
          <div style={styles.alertsGrid}>
            <div
              style={
                outOfControlCount > 0 ? styles.alertDanger : styles.alertSuccess
              }
            >
              <div style={styles.alertContent}>
                {outOfControlCount > 0 ? (
                  <AlertTriangle
                    style={{ ...styles.iconMedium, color: '#dc2626' }}
                  />
                ) : (
                  <CheckCircle
                    style={{ ...styles.iconMedium, color: '#16a34a' }}
                  />
                )}
                <div>
                  <p style={styles.alertLabel}>Estado del Proceso</p>
                  <p
                    style={
                      outOfControlCount > 0
                        ? styles.alertValueDanger
                        : styles.alertValueSuccess
                    }
                  >
                    {outOfControlCount > 0
                      ? `${outOfControlCount} Puntos Fuera`
                      : 'En Control'}
                  </p>
                </div>
              </div>
            </div>

            <div style={styles.alertInfo}>
              <div style={styles.alertContent}>
                <TrendingUp
                  style={{ ...styles.iconMedium, color: '#2563eb' }}
                />
                <div>
                  <p style={styles.alertLabel}>Muestras Analizadas</p>
                  <p style={styles.alertValueInfo}>{data.length}</p>
                </div>
              </div>
            </div>

            {stats?.processCapability && (
              <div style={styles.alertCapability}>
                <div style={styles.alertContent}>
                  <BarChart3
                    style={{ ...styles.iconMedium, color: '#84cc16' }}
                  />
                  <div>
                    <p style={styles.alertLabel}>Cpk del Proceso</p>
                    <p style={styles.alertValueCapability}>
                      {stats.processCapability.Cpk.toFixed(3)}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {data.length > 0 && stats && (
          <div>
            <div style={styles.chartCard}>
              <h3 style={styles.chartTitle}>Gráfico X̅ (Medias)</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                  <XAxis dataKey="sample" stroke="#1e40af" />
                  <YAxis stroke="#1e40af" />
                  <Tooltip />
                  <Legend />
                  <ReferenceLine
                    y={chartType === 'xbar-r' ? stats.uclXBar : stats.uclXBarS}
                    stroke="#ef4444"
                    strokeDasharray="5 5"
                    label="UCL"
                    strokeWidth={2}
                  />
                  <ReferenceLine
                    y={stats.xBarBar}
                    stroke="#10b981"
                    strokeWidth={2}
                    label="X̅̅"
                  />
                  <ReferenceLine
                    y={chartType === 'xbar-r' ? stats.lclXBar : stats.lclXBarS}
                    stroke="#ef4444"
                    strokeDasharray="5 5"
                    label="LCL"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="mean"
                    stroke="#2563eb"
                    strokeWidth={2}
                    dot={(props: any) => {
                      const status = chartData[props.index]?.meanStatus;
                      const color =
                        status === 'danger'
                          ? '#ef4444'
                          : status === 'warning'
                          ? '#f59e0b'
                          : '#2563eb';
                      return (
                        <circle
                          cx={props.cx}
                          cy={props.cy}
                          r={5}
                          fill={color}
                          stroke="white"
                          strokeWidth={2}
                        />
                      );
                    }}
                    name="Media"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div style={{ ...styles.chartCard, marginTop: '24px' }}>
              <h3 style={styles.chartTitle}>
                {chartType === 'xbar-r'
                  ? 'Gráfico R (Rangos)'
                  : 'Gráfico S (Desviación Estándar)'}
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                  <XAxis dataKey="sample" stroke="#1e40af" />
                  <YAxis stroke="#1e40af" />
                  <Tooltip />
                  <Legend />
                  <ReferenceLine
                    y={chartType === 'xbar-r' ? stats.uclR : stats.uclS}
                    stroke="#ef4444"
                    strokeDasharray="5 5"
                    label="UCL"
                    strokeWidth={2}
                  />
                  <ReferenceLine
                    y={chartType === 'xbar-r' ? stats.rBar : stats.sBar}
                    stroke="#10b981"
                    strokeWidth={2}
                    label={chartType === 'xbar-r' ? 'R̅' : 'S̅'}
                  />
                  <ReferenceLine
                    y={chartType === 'xbar-r' ? stats.lclR : stats.lclS}
                    stroke="#ef4444"
                    strokeDasharray="5 5"
                    label="LCL"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey={chartType === 'xbar-r' ? 'range' : 'stdev'}
                    stroke="#84cc16"
                    strokeWidth={2}
                    dot={(props: any) => {
                      const status =
                        chartType === 'xbar-r'
                          ? chartData[props.index]?.rangeStatus
                          : chartData[props.index]?.stdevStatus;
                      const color =
                        status === 'danger'
                          ? '#ef4444'
                          : status === 'warning'
                          ? '#f59e0b'
                          : '#84cc16';
                      return (
                        <circle
                          cx={props.cx}
                          cy={props.cy}
                          r={5}
                          fill={color}
                          stroke="white"
                          strokeWidth={2}
                        />
                      );
                    }}
                    name={chartType === 'xbar-r' ? 'Rango' : 'Desv. Est.'}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {stats.processCapability && (
              <div style={{ ...styles.capabilityCard, marginTop: '24px' }}>
                <h3 style={styles.chartTitle}>
                  Indicadores de Capacidad del Proceso
                </h3>
                <div style={styles.capabilityGrid}>
                  <div style={styles.capabilityBox}>
                    <p style={styles.capabilityLabel}>Cp</p>
                    <p style={styles.capabilityValue}>
                      {stats.processCapability.Cp.toFixed(3)}
                    </p>
                    <p style={styles.capabilityDesc}>Capacidad Potencial</p>
                  </div>
                  <div
                    style={{
                      ...styles.capabilityBox,
                      background:
                        'linear-gradient(135deg, #ecfccb 0%, #d9f99d 100%)',
                    }}
                  >
                    <p style={{ ...styles.capabilityLabel, color: '#4d7c0f' }}>
                      Cpk
                    </p>
                    <p style={{ ...styles.capabilityValue, color: '#365314' }}>
                      {stats.processCapability.Cpk.toFixed(3)}
                    </p>
                    <p style={{ ...styles.capabilityDesc, color: '#4d7c0f' }}>
                      Capacidad Real
                    </p>
                  </div>
                  <div
                    style={{
                      ...styles.capabilityBox,
                      background:
                        'linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%)',
                    }}
                  >
                    <p style={{ ...styles.capabilityLabel, color: '#7e22ce' }}>
                      Pp
                    </p>
                    <p style={{ ...styles.capabilityValue, color: '#581c87' }}>
                      {stats.processCapability.Pp.toFixed(3)}
                    </p>
                    <p style={{ ...styles.capabilityDesc, color: '#7e22ce' }}>
                      Performance Potencial
                    </p>
                  </div>
                  <div
                    style={{
                      ...styles.capabilityBox,
                      background:
                        'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                    }}
                  >
                    <p style={{ ...styles.capabilityLabel, color: '#b45309' }}>
                      Ppk
                    </p>
                    <p style={{ ...styles.capabilityValue, color: '#78350f' }}>
                      {stats.processCapability.Ppk.toFixed(3)}
                    </p>
                    <p style={{ ...styles.capabilityDesc, color: '#b45309' }}>
                      Performance Real
                    </p>
                  </div>
                </div>
                <div style={styles.capabilityInfo}>
                  <p style={styles.specText}>
                    <strong>Especificaciones:</strong> LSL ={' '}
                    {stats.processCapability.LSL} | USL ={' '}
                    {stats.processCapability.USL}
                  </p>
                  <p style={styles.interpText}>
                    <strong>Interpretación:</strong> Cpk &gt; 1.33 = Proceso
                    capaz | Cpk entre 1.00-1.33 = Aceptable | Cpk &lt; 1.00 = No
                    capaz
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {data.length === 0 && (
          <div style={styles.emptyState}>
            <BarChart3 style={styles.iconLarge} />
            <h3 style={styles.emptyTitle}>¡Comienza a Analizar tu Proceso!</h3>
            <p style={styles.emptyText}>
              Carga tus datos o usa los datos de ejemplo para generar los
              gráficos de control.
            </p>
          </div>
        )}
      </div>

      <div style={styles.footer}>
        <div style={styles.footerContent}>
          <p style={styles.footerText}>
            <span style={styles.footerBrand}>QualityWatch</span> • Desarrollado
            por Equipo QualityWatch
          </p>
          <p style={styles.footerSubtext}>
            Universidad del Magdalena • Ingeniería Industrial • 2025
          </p>
        </div>
      </div>
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f8fafc 0%, #e0f2fe 100%)',
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  header: {
    background: 'linear-gradient(90deg, #1e3a8a 0%, #1e40af 100%)',
    color: 'white',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
  },
  headerContent: {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: '24px 16px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap' as 'wrap',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  icon: {
    width: '40px',
    height: '40px',
  },
  title: {
    fontSize: '30px',
    fontWeight: 'bold',
    margin: 0,
  },
  subtitle: {
    color: '#bfdbfe',
    fontSize: '14px',
    margin: '4px 0 0 0',
  },
  headerRight: {
    textAlign: 'right' as 'right',
  },
  program: {
    color: '#84cc16',
    fontWeight: '600',
    fontSize: '14px',
    margin: 0,
  },
  team: {
    color: '#bfdbfe',
    fontSize: '14px',
    margin: '4px 0 0 0',
  },
  mainContent: {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: '32px 16px',
  },
  card: {
    background: 'white',
    borderRadius: '12px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    padding: '24px',
    marginBottom: '24px',
    borderTop: '4px solid #84cc16',
  },
  cardTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#1e3a8a',
    marginBottom: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  iconSmall: {
    width: '24px',
    height: '24px',
    color: '#84cc16',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '24px',
  },
  gridTwo: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '600',
    color: '#1e3a8a',
    marginBottom: '8px',
  },
  textarea: {
    width: '100%',
    border: '2px solid #bfdbfe',
    borderRadius: '8px',
    padding: '12px',
    fontSize: '14px',
    fontFamily: 'monospace',
    resize: 'vertical' as 'vertical',
    boxSizing: 'border-box' as 'border-box',
  },
  select: {
    width: '100%',
    border: '2px solid #bfdbfe',
    borderRadius: '8px',
    padding: '12px',
    fontSize: '14px',
    boxSizing: 'border-box' as 'border-box',
  },
  input: {
    width: '100%',
    border: '2px solid #bfdbfe',
    borderRadius: '8px',
    padding: '12px',
    fontSize: '14px',
    boxSizing: 'border-box' as 'border-box',
  },
  formGroup: {
    marginBottom: '16px',
  },
  buttonGroup: {
    display: 'flex',
    gap: '12px',
    marginTop: '12px',
    flexWrap: 'wrap' as 'wrap',
  },
  buttonPrimary: {
    flex: 1,
    minWidth: '120px',
    background: '#84cc16',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    padding: '12px 16px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s',
  },
  buttonSecondary: {
    flex: 1,
    minWidth: '120px',
    background: '#2563eb',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    padding: '12px 16px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s',
  },
  buttonDanger: {
    flex: 1,
    minWidth: '120px',
    background: '#ef4444',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    padding: '12px 16px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s',
  },
  fileInput: {
    width: '100%',
    padding: '8px',
    fontSize: '14px',
    border: '2px solid #bae6fd',
    borderRadius: '6px',
    backgroundColor: 'white',
    cursor: 'pointer',
  },
  alertsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
    marginBottom: '24px',
  },
  alertDanger: {
    background: '#fef2f2',
    border: '2px solid #fecaca',
    borderRadius: '12px',
    padding: '16px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
  },
  alertSuccess: {
    background: '#f0fdf4',
    border: '2px solid #bbf7d0',
    borderRadius: '12px',
    padding: '16px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
  },
  alertInfo: {
    background: '#eff6ff',
    border: '2px solid #bfdbfe',
    borderRadius: '12px',
    padding: '16px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
  },
  alertCapability: {
    background: '#f7fee7',
    border: '2px solid #d9f99d',
    borderRadius: '12px',
    padding: '16px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
  },
  alertContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  iconMedium: {
    width: '32px',
    height: '32px',
  },
  alertLabel: {
    fontSize: '12px',
    fontWeight: '500',
    color: '#6b7280',
    margin: 0,
  },
  alertValueDanger: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#dc2626',
    margin: '4px 0 0 0',
  },
  alertValueSuccess: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#16a34a',
    margin: '4px 0 0 0',
  },
  alertValueInfo: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#2563eb',
    margin: '4px 0 0 0',
  },
  alertValueCapability: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#65a30d',
    margin: '4px 0 0 0',
  },
  chartCard: {
    background: 'white',
    borderRadius: '12px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    padding: '24px',
    borderLeft: '4px solid #2563eb',
  },
  capabilityCard: {
    background: 'white',
    borderRadius: '12px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    padding: '24px',
    borderLeft: '4px solid #eab308',
  },
  chartTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#1e3a8a',
    marginBottom: '16px',
  },
  capabilityGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '16px',
    marginBottom: '16px',
  },
  capabilityBox: {
    background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
    border: '1px solid #93c5fd',
    borderRadius: '8px',
    padding: '16px',
    textAlign: 'center' as 'center',
  },
  capabilityLabel: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#1e40af',
    margin: 0,
  },
  capabilityValue: {
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#1e3a8a',
    margin: '8px 0',
  },
  capabilityDesc: {
    fontSize: '12px',
    color: '#3b82f6',
    margin: '4px 0 0 0',
  },
  capabilityInfo: {
    background: '#f9fafb',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
    padding: '16px',
  },
  specText: {
    fontSize: '14px',
    color: '#374151',
    margin: '0 0 8px 0',
  },
  interpText: {
    fontSize: '12px',
    color: '#6b7280',
    margin: 0,
  },
  emptyState: {
    background: 'white',
    borderRadius: '12px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    padding: '48px 24px',
    textAlign: 'center' as 'center',
    border: '2px dashed #bfdbfe',
  },
  iconLarge: {
    width: '64px',
    height: '64px',
    color: '#bfdbfe',
    margin: '0 auto 16px',
  },
  emptyTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#1e3a8a',
    margin: '0 0 8px 0',
  },
  emptyText: {
    color: '#6b7280',
    margin: 0,
  },
  footer: {
    background: '#1e3a8a',
    color: 'white',
    padding: '16px',
    marginTop: '48px',
  },
  footerContent: {
    maxWidth: '1280px',
    margin: '0 auto',
    textAlign: 'center' as 'center',
  },
  footerText: {
    fontSize: '14px',
    margin: 0,
  },
  footerBrand: {
    color: '#84cc16',
    fontWeight: '600',
  },
  footerSubtext: {
    fontSize: '12px',
    color: '#bfdbfe',
    margin: '4px 0 0 0',
  },
};

export default QualityWatch;
