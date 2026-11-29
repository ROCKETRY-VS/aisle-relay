using System;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("Aisle Relay")]
[assembly: AssemblyProduct("Aisle Relay")]
[assembly: AssemblyVersion("1.2.0.0")]
[assembly: AssemblyFileVersion("1.2.0.0")]

internal static class Program
{
    [STAThread]
    private static void Main()
    {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new GameWindow());
    }
}

internal sealed class GameWindow : Form
{
    private const string GameHost = "aisle-relay.example";
    private readonly WebView2 gameView;

    internal GameWindow()
    {
        Text = "Aisle Relay";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = Color.FromArgb(16, 20, 25);
        ClientSize = new Size(1150, 820);
        MinimumSize = new Size(570, 480);
        gameView = new WebView2 { Dock = DockStyle.Fill, DefaultBackgroundColor = BackColor };
        Controls.Add(gameView);
        Shown += OpenGame;
    }

    private async void OpenGame(object sender, EventArgs args)
    {
        try
        {
            string files = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "game");
            if (!File.Exists(Path.Combine(files, "index.html")))
                throw new FileNotFoundException("Extract the entire Aisle Relay folder before starting the game.");

            string saveFolder = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "AisleRelay", "WebView2");
            var environment = await CoreWebView2Environment.CreateAsync(null, saveFolder);
            await gameView.EnsureCoreWebView2Async(environment);
            if (IsDisposed) return;

            var view = gameView.CoreWebView2;
            view.Settings.AreDefaultContextMenusEnabled = false;
            view.Settings.AreDevToolsEnabled = false;
            view.Settings.AreBrowserAcceleratorKeysEnabled = false;
            gameView.AllowExternalDrop = false;
            view.NewWindowRequested += (source, request) => request.Handled = true;
            view.NavigationStarting += (source, request) =>
            {
                Uri url;
                request.Cancel = !Uri.TryCreate(request.Uri, UriKind.Absolute, out url)
                    || url.Scheme != Uri.UriSchemeHttps || url.Host != GameHost;
            };
            view.NavigationCompleted += (source, navigation) =>
            {
                if (!navigation.IsSuccess)
                    ShowLaunchError("The game files could not be loaded. Extract the full ZIP and try again.");
            };
            view.SetVirtualHostNameToFolderMapping(GameHost, files, CoreWebView2HostResourceAccessKind.Deny);
            view.Navigate("https://" + GameHost + "/index.html");
        }
        catch (WebView2RuntimeNotFoundException)
        {
            ShowLaunchError("Install the Microsoft Edge WebView2 Runtime and reopen Aisle Relay.");
        }
        catch (Exception exception)
        {
            ShowLaunchError(exception.Message);
        }
    }

    private void ShowLaunchError(string message)
    {
        if (IsDisposed) return;
        MessageBox.Show(this, message, "Aisle Relay", MessageBoxButtons.OK, MessageBoxIcon.Error);
        Close();
    }
}
