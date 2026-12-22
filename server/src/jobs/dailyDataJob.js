const { Price, Weather } = require('../models');

async function runDailyDataSummary() {
  const latestPrice = await Price.findOne().sort({ date: -1 });
  const latestWeather = await Weather.findOne().sort({ date: -1 });
  const totalPrices = await Price.countDocuments();
  return {
    ranAt: new Date().toISOString(),
    totalPrices,
    latestPriceDate: latestPrice ? latestPrice.date : null,
    latestWeatherDate: latestWeather ? latestWeather.date : null,
  };
}

module.exports = { runDailyDataSummary };
