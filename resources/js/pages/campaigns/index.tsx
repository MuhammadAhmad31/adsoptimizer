import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Campaigns',
        href: '/campaigns',
    },
];

type CampaignRecord = {
    id: number;
    name: string;
    platform: 'facebook' | 'google' | 'tiktok';
    impressions: number;
    clicks: number;
    conversions: number;
    spend: number;
    revenue: number;
    start_date: string;
    end_date: string;
    ctr: number;
    cpc: number;
    cpa: number;
    roas: number;
};

type CampaignForm = {
    name: string;
    platform: 'facebook' | 'google' | 'tiktok';
    impressions: number;
    clicks: number;
    conversions: number;
    spend: number;
    revenue: number;
    start_date: string;
    end_date: string;
};

type CsvForm = {
    file: File | null;
};

type CampaignPageProps = {
    campaigns: CampaignRecord[];
};

export default function CampaignPage({ campaigns }: CampaignPageProps) {
    const page = usePage<SharedData>();
    const flash = page.props.flash;
    const successMessage = flash?.success;
    const errorMessage = flash?.error;

    const {
        data: campaignData,
        setData: setCampaignData,
        post: postCampaign,
        processing: processingCampaign,
        errors: campaignErrors,
        reset: resetCampaign,
    } = useForm<CampaignForm>({
        name: '',
        platform: 'facebook',
        impressions: 0,
        clicks: 0,
        conversions: 0,
        spend: 0,
        revenue: 0,
        start_date: '',
        end_date: '',
    });

    const {
        data: csvData,
        setData: setCsvData,
        post: postCsv,
        processing: processingCsv,
        errors: csvErrors,
        reset: resetCsv,
    } = useForm<CsvForm>({
        file: null,
    });

    const submitCampaign: FormEventHandler = (event) => {
        event.preventDefault();

        postCampaign(route('campaigns.store'), {
            onSuccess: () => resetCampaign(),
            preserveScroll: true,
        });
    };

    const submitCsv: FormEventHandler = (event) => {
        event.preventDefault();

        postCsv(route('campaigns.import'), {
            forceFormData: true,
            onSuccess: () => resetCsv(),
            preserveScroll: true,
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Campaign Data" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                {successMessage && (
                    <div className="rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-800">{successMessage}</div>
                )}

                {errorMessage && (
                    <div className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800">{errorMessage}</div>
                )}

                <div className="grid gap-6 xl:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Add Campaign</CardTitle>
                            <CardDescription>Input ad campaign metrics manually.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form className="grid gap-3 md:grid-cols-2" onSubmit={submitCampaign}>
                                <div className="space-y-1 md:col-span-2">
                                    <Label htmlFor="name">Campaign Name</Label>
                                    <Input id="name" value={campaignData.name} onChange={(event) => setCampaignData('name', event.target.value)} />
                                    <InputError message={campaignErrors.name} />
                                </div>
                                <div className="space-y-1">
                                    <Label htmlFor="platform">Platform</Label>
                                    <Select
                                        value={campaignData.platform}
                                        onValueChange={(value: CampaignForm['platform']) => setCampaignData('platform', value)}
                                    >
                                        <SelectTrigger id="platform">
                                            <SelectValue placeholder="Select platform" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="facebook">Facebook</SelectItem>
                                            <SelectItem value="google">Google</SelectItem>
                                            <SelectItem value="tiktok">TikTok</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <InputError message={campaignErrors.platform} />
                                </div>
                                <div className="space-y-1">
                                    <Label htmlFor="spend">Spend</Label>
                                    <Input
                                        id="spend"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={campaignData.spend}
                                        onChange={(event) => setCampaignData('spend', Number(event.target.value))}
                                    />
                                    <InputError message={campaignErrors.spend} />
                                </div>
                                <div className="space-y-1">
                                    <Label htmlFor="revenue">Revenue</Label>
                                    <Input
                                        id="revenue"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={campaignData.revenue}
                                        onChange={(event) => setCampaignData('revenue', Number(event.target.value))}
                                    />
                                    <InputError message={campaignErrors.revenue} />
                                </div>
                                <div className="space-y-1">
                                    <Label htmlFor="impressions">Impressions</Label>
                                    <Input
                                        id="impressions"
                                        type="number"
                                        min="0"
                                        value={campaignData.impressions}
                                        onChange={(event) => setCampaignData('impressions', Number(event.target.value))}
                                    />
                                    <InputError message={campaignErrors.impressions} />
                                </div>
                                <div className="space-y-1">
                                    <Label htmlFor="clicks">Clicks</Label>
                                    <Input
                                        id="clicks"
                                        type="number"
                                        min="0"
                                        value={campaignData.clicks}
                                        onChange={(event) => setCampaignData('clicks', Number(event.target.value))}
                                    />
                                    <InputError message={campaignErrors.clicks} />
                                </div>
                                <div className="space-y-1">
                                    <Label htmlFor="conversions">Conversions</Label>
                                    <Input
                                        id="conversions"
                                        type="number"
                                        min="0"
                                        value={campaignData.conversions}
                                        onChange={(event) => setCampaignData('conversions', Number(event.target.value))}
                                    />
                                    <InputError message={campaignErrors.conversions} />
                                </div>
                                <div className="space-y-1">
                                    <Label htmlFor="start_date">Start Date</Label>
                                    <DatePicker
                                        id="start_date"
                                        value={campaignData.start_date}
                                        onChange={(value) => setCampaignData('start_date', value)}
                                        placeholder="Pick start date"
                                    />
                                    <InputError message={campaignErrors.start_date} />
                                </div>
                                <div className="space-y-1">
                                    <Label htmlFor="end_date">End Date</Label>
                                    <DatePicker
                                        id="end_date"
                                        value={campaignData.end_date}
                                        onChange={(value) => setCampaignData('end_date', value)}
                                        placeholder="Pick end date"
                                    />
                                    <InputError message={campaignErrors.end_date} />
                                </div>
                                <Button type="submit" className="md:col-span-2" disabled={processingCampaign}>
                                    {processingCampaign ? 'Saving...' : 'Save Campaign'}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>CSV Upload</CardTitle>
                            <CardDescription>
                                Bulk upload campaigns. Columns: campaign_name, platform, impressions, clicks, conversions, spend, revenue, start_date, end_date.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button asChild variant="secondary" className="mb-3 w-full">
                                <a href={route('campaigns.template')}>Download CSV Template</a>
                            </Button>
                            <form className="space-y-3" onSubmit={submitCsv}>
                                <Input
                                    type="file"
                                    accept=".csv,text/csv"
                                    onChange={(event) => setCsvData('file', event.target.files?.[0] ?? null)}
                                />
                                <InputError message={csvErrors.file} />
                                <Button type="submit" className="w-full" variant="outline" disabled={processingCsv || !csvData.file}>
                                    {processingCsv ? 'Uploading...' : 'Upload CSV'}
                                </Button>
                            </form>
                            <Button asChild className="mt-4 w-full">
                                <Link href={route('analyses.create')}>Continue to AI Analysis</Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Campaign Data</CardTitle>
                        <CardDescription>All campaigns with computed performance metrics.</CardDescription>
                    </CardHeader>
                    <CardContent className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead>
                                <tr className="border-b text-left">
                                    <th className="p-2">Campaign</th>
                                    <th className="p-2">Platform</th>
                                    <th className="p-2">Date Range</th>
                                    <th className="p-2">Impressions</th>
                                    <th className="p-2">Clicks</th>
                                    <th className="p-2">Conversions</th>
                                    <th className="p-2">Spend</th>
                                    <th className="p-2">Revenue</th>
                                    <th className="p-2">CTR</th>
                                    <th className="p-2">CPC</th>
                                    <th className="p-2">CPA</th>
                                    <th className="p-2">ROAS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {campaigns.length === 0 && (
                                    <tr>
                                        <td colSpan={12} className="p-4 text-center text-muted-foreground">
                                            No campaign data yet.
                                        </td>
                                    </tr>
                                )}
                                {campaigns.map((campaign) => (
                                    <tr key={campaign.id} className="border-b">
                                        <td className="p-2">{campaign.name}</td>
                                        <td className="p-2 capitalize">{campaign.platform}</td>
                                        <td className="p-2">
                                            {campaign.start_date} - {campaign.end_date}
                                        </td>
                                        <td className="p-2">{campaign.impressions.toLocaleString()}</td>
                                        <td className="p-2">{campaign.clicks.toLocaleString()}</td>
                                        <td className="p-2">{campaign.conversions.toLocaleString()}</td>
                                        <td className="p-2">${campaign.spend.toFixed(2)}</td>
                                        <td className="p-2">${campaign.revenue.toFixed(2)}</td>
                                        <td className="p-2">{campaign.ctr.toFixed(2)}%</td>
                                        <td className="p-2">${campaign.cpc.toFixed(2)}</td>
                                        <td className="p-2">${campaign.cpa.toFixed(2)}</td>
                                        <td className="p-2">{campaign.roas.toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
