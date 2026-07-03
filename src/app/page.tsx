import { 
  getWeatherForNewYork, 
  getForecastForNewYork, 
  getHourlyForecastForNewYork 
} from "@/lib/actions";
import { 
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription
} from "@/components/ui/card";

// --- تعريف الـ Types بناءً على الـ Actions الخاصة بك ---

interface CurrentWeatherData {
  cityName: string;
  weather: {
    WeatherText: string;
    WeatherIcon: number;
    IsDayTime: boolean;
    Temperature: {
      Metric: { Value: number; Unit: string };
    };
    LocalObservationDateTime: string;
  };
}

interface DailyForecastItem {
  Date: string;
  Temperature: {
    Minimum: { Value: number; Unit: string };
    Maximum: { Value: number; Unit: string };
  };
  Day: { Icon: number; IconPhrase: string };
  Night: { Icon: number; IconPhrase: string };
}

interface ForecastData {
  cityName: string;
  forecast: DailyForecastItem[];
}

interface HourlyForecastItem {
  DateTime: string;
  WeatherIcon: number;
  IconPhrase: string;
  Temperature: { Value: number; Unit: string };
}

interface HourlyForecastData {
  cityName: string;
  hourlyForecast: HourlyForecastItem[];
}

export default async function Home() {
  // جلب البيانات بالتوازي لضمان أفضل سرعة وأداء
  const [currentData, forecastData, hourlyData] = await Promise.all([
    getWeatherForNewYork() as Promise<CurrentWeatherData | null>,
    getForecastForNewYork() as Promise<ForecastData | null>,
    getHourlyForecastForNewYork() as Promise<HourlyForecastData | null>
  ]);

  if (!currentData || !forecastData || !hourlyData) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-destructive font-medium">Failed to load weather data. Please check your API key.</p>
      </div>
    );
  }

  // دالة تحويل رقم أيقونة AccuWeather إلى رابط صورة حقيقي وعالي الجودة
  const getIconUrl = (iconNumber: number) => {
    const formattedNumber = String(iconNumber).padStart(2, "0");
    return `https://developer.accuweather.com/sites/default/files/${formattedNumber}-s.png`;
  };

  // تنسيق الوقت المخصص لتوقعات الساعات (مثال: 4 PM)
  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "numeric",
      hour12: true,
    });
  };

  // تنسيق أيام الأسبوع (مثال: Mon, Tue)
  const getDayName = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", { weekday: "short" });
  };

  return (
    <main className="container max-w-5xl mx-auto p-4 md:p-8 space-y-6">
      
      {/* 1. قسم الطقس الحالي (Hero Section) */}
      <section id="current-weather">
        <Card className="overflow-hidden border-muted-foreground/20 shadow-md">
          <CardContent className="pt-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="bg-primary/5 p-2 rounded-xl">
                <img 
                  src={getIconUrl(currentData.weather.WeatherIcon)} 
                  alt={currentData.weather.WeatherText}
                  className="w-20 h-20 object-contain drop-shadow"
                />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight">{currentData.cityName}</h1>
                <p className="text-lg text-muted-foreground font-medium mt-0.5">
                  {currentData.weather.WeatherText}
                </p>
              </div>
            </div>
            
            <div className="flex flex-col sm:items-end">
              <span className="text-6xl font-black tracking-tighter">
                {Math.round(currentData.weather.Temperature.Metric.Value)}°
                <span className="text-3xl font-light text-muted-foreground">
                  {currentData.weather.Temperature.Metric.Unit}
                </span>
              </span>
              <span className="text-xs text-muted-foreground mt-1">
                Updated: {new Date(currentData.weather.LocalObservationDateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </span>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* 2. قسم توقعات الساعات (Hourly Forecast) */}
      <section id="hourly-forecast">
        <Card className="border-muted-foreground/20 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-bold">Hourly Forecast</CardTitle>
            <CardDescription>The next 12 hours of weather</CardDescription>
          </CardHeader>
          <CardContent>
            {/* شريط تمرير أفقي سلس ومخفي الـ Scrollbar */}
            <div className="flex gap-4 overflow-x-auto pb-3 scrollbar-none snap-x">
              {hourlyData.hourlyForecast.map((hour, index) => (
                <div 
                  key={index} 
                  className="flex flex-col items-center justify-between min-w-18.75 p-3 bg-muted/40 rounded-xl snap-center border border-transparent hover:border-muted-foreground/10 transition"
                >
                  <span className="text-xs font-semibold text-muted-foreground">
                    {index === 0 ? "Now" : formatTime(hour.DateTime)}
                  </span>
                  <img 
                    src={getIconUrl(hour.WeatherIcon)} 
                    alt={hour.IconPhrase}
                    className="w-10 h-10 my-2 object-contain"
                  />
                  <span className="text-sm font-bold">
                    {Math.round(hour.Temperature.Value)}°
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* 3. قسم توقعات الأيام القادمة (5-Day Forecast) */}
      <section id="daily-forecast" className="space-y-3">
        <div className="px-1">
          <h2 className="text-xl font-bold tracking-tight">5-Day Forecast</h2>
          <p className="text-sm text-muted-foreground">Extended forecast for the week</p>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {forecastData.forecast.map((day, index) => (
            <Card key={index} className="border-muted-foreground/20 shadow-sm hover:shadow transition-shadow">
              <CardContent className="pt-5 flex flex-col items-center justify-between h-full space-y-3">
                <span className="font-bold text-sm text-muted-foreground tracking-wide">
                  {index === 0 ? "Today" : getDayName(day.Date)}
                </span>
                
                <div className="relative group">
                  <img 
                    src={getIconUrl(day.Day.Icon)} 
                    alt={day.Day.IconPhrase}
                    className="w-14 h-14 object-contain drop-shadow-sm group-hover:scale-105 transition-transform"
                  />
                </div>
                
                <span className="text-xs font-medium text-center line-clamp-1 text-muted-foreground/90 max-w-[110px]">
                  {day.Day.IconPhrase}
                </span>
                
                <div className="text-sm font-bold w-full pt-2 border-t border-muted/60 flex justify-center gap-2">
                  <span className="text-foreground">{Math.round(day.Temperature.Maximum.Value)}°</span>
                  <span className="text-muted-foreground/40 font-light">|</span>
                  <span className="text-muted-foreground">{Math.round(day.Temperature.Minimum.Value)}°</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

    </main>
  );
}