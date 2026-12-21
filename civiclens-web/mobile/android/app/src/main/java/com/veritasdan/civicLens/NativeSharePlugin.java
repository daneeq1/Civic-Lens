package com.veritasdan.civicLens;

import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import androidx.core.content.FileProvider;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.util.Set;

/**
 * Opens the system share sheet for a link, or for a file the website has downloaded (an export), because a WebView
 * cannot save downloads itself. It can only write into its own cache folder and never reads files.
 */
@CapacitorPlugin(name = "NativeShare")
public class NativeSharePlugin extends Plugin {

    static final int MAX_BYTES = 25 * 1024 * 1024;
    static final Set<String> MIME_TYPES = Set.of(
        "text/csv",
        "application/json",
        "text/plain",
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    @PluginMethod
    public void shareText(PluginCall call) {
        String title = call.getString("title", "");
        String body = joinNonEmpty(call.getString("text", ""), webAddress(call.getString("url", "")));
        if (body.isEmpty()) {
            call.reject("Nothing to share", "INVALID");
            return;
        }
        Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, body);
        if (!title.isEmpty()) send.putExtra(Intent.EXTRA_TITLE, title);
        getActivity().startActivity(Intent.createChooser(send, title.isEmpty() ? null : title));
        call.resolve();
    }

    @PluginMethod
    public void shareFile(PluginCall call) {
        String name = safeName(call.getString("name", ""));
        String mimeType = call.getString("mimeType", "");
        String data = call.getString("data", "");
        if (name == null || !MIME_TYPES.contains(mimeType) || data.length() > MAX_BYTES / 3 * 4 + 4) {
            call.reject("This file cannot be shared", "INVALID");
            return;
        }
        byte[] bytes;
        try {
            bytes = Base64.decode(data, Base64.DEFAULT);
        } catch (IllegalArgumentException e) {
            call.reject("This file cannot be shared", "INVALID");
            return;
        }
        try {
            File file = writeExport(name, bytes);
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", file);
            Intent send = new Intent(Intent.ACTION_SEND)
                .setType(mimeType)
                .putExtra(Intent.EXTRA_STREAM, uri)
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            send.setClipData(ClipData.newRawUri(name, uri));
            Intent chooser = Intent.createChooser(send, name).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(chooser);
            call.resolve();
        } catch (IOException | IllegalArgumentException e) {
            call.reject("The file could not be saved", "WRITE_FAILED");
        }
    }

    /** Keeps only the latest export, so finished downloads do not pile up in the cache. */
    private File writeExport(String name, byte[] bytes) throws IOException {
        File dir = new File(getContext().getCacheDir(), "exports");
        File[] old = dir.listFiles();
        if (old != null) for (File f : old) f.delete();
        if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("No export folder");
        File file = new File(dir, name);
        try (FileOutputStream out = new FileOutputStream(file)) {
            out.write(bytes);
        }
        return file;
    }

    /** The last path segment with only safe characters, or null when nothing usable is left. */
    static String safeName(String raw) {
        String base = raw.substring(raw.lastIndexOf('/') + 1).replaceAll("[^A-Za-z0-9._-]", "_");
        if (base.length() > 100) base = base.substring(base.length() - 100);
        return base.isEmpty() || base.startsWith(".") ? null : base;
    }

    private static String webAddress(String url) {
        return url.startsWith("https://") || url.startsWith("http://") ? url : "";
    }

    private static String joinNonEmpty(String a, String b) {
        if (a.isEmpty()) return b;
        return b.isEmpty() ? a : a + "\n" + b;
    }
}
