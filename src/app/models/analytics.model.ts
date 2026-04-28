export interface AnalyticsOverview {
    kpis: {
        totalRevenue: string;
        bookingCount: number;
    };
    revenueSeries: {
        date: string;
        revenue: string;
        count: number;
    }[];
    revenuePerEmployee: {
        employeeId: string;
        series: {
            date: string;
            revenue: string;
            count: 1;
        }[];
    }[];
    topEmployee: {
        employeeId: string;
        revenue: string;
    };
    topService: {
        [key: string]: string | number;
    };
    uniqueCustomers: number;
}
