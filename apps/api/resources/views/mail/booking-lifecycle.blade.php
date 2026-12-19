<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>{{ $headline }}</title>
</head>
<body style="margin:0;padding:24px;background-color:#FAF7F2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#2E221E;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#FFFFFF;border:1px solid #E5D7C6;border-radius:8px;overflow:hidden;">
        <tr>
            <td style="padding:28px 32px;border-bottom:1px solid #F0E6D9;">
                <p style="margin:0 0 6px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#8D5B4C;">Marked by Francene</p>
                <h1 style="margin:0;font-size:22px;font-weight:600;color:#2E221E;">{{ $headline }}</h1>
            </td>
        </tr>
        <tr>
            <td style="padding:24px 32px;">
                <p style="margin:0 0 16px;font-size:15px;line-height:1.55;">Hi {{ $recipientName }},</p>
                <p style="margin:0 0 20px;font-size:15px;line-height:1.55;">{{ $intro }}</p>

                @if ($details !== [])
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin-bottom:24px;background-color:#FAF7F2;border-radius:6px;">
                        @foreach ($details as $label => $value)
                            <tr>
                                <td style="padding:10px 14px;font-size:13px;color:#6E5A52;border-bottom:1px solid #EDE2D5;width:42%;vertical-align:top;">{{ $label }}</td>
                                <td style="padding:10px 14px;font-size:13px;font-weight:600;color:#2E221E;border-bottom:1px solid #EDE2D5;vertical-align:top;">{{ $value }}</td>
                            </tr>
                        @endforeach
                    </table>
                @endif

                @if ($actionUrl && $actionLabel)
                    <p style="margin:0 0 20px;">
                        <a href="{{ $actionUrl }}" style="display:inline-block;padding:11px 20px;background-color:#8D5B4C;color:#FFFFFF;text-decoration:none;border-radius:6px;font-size:14px;font-weight:600;">{{ $actionLabel }}</a>
                    </p>
                @endif

                <p style="margin:0;font-size:13px;line-height:1.5;color:#6E5A52;">
                    All appointment times are shown in Philippine Standard Time (Asia/Manila, UTC+8).
                </p>
            </td>
        </tr>
    </table>
</body>
</html>
