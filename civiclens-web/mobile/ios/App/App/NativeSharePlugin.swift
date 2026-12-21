import Capacitor
import UIKit

/// Opens the system share sheet for a link, or for a file the website has downloaded (an export), because a web view
/// cannot save downloads itself. It can only write into its own temporary folder and never reads files.
@objc(NativeSharePlugin)
public class NativeSharePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "NativeSharePlugin"
    public let jsName = "NativeShare"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "shareText", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "shareFile", returnType: CAPPluginReturnPromise),
    ]

    static let maxBytes = 25 * 1024 * 1024
    static let mimeTypes: Set<String> = [
        "text/csv",
        "application/json",
        "text/plain",
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ]

    @objc func shareText(_ call: CAPPluginCall) {
        var items: [Any] = []
        if let text = call.getString("text"), !text.isEmpty { items.append(text) }
        if let url = call.getString("url").flatMap(URL.init(string:)), ["https", "http"].contains(url.scheme) { items.append(url) }
        guard !items.isEmpty else { return call.reject("Nothing to share", "INVALID") }
        present(items, call)
    }

    @objc func shareFile(_ call: CAPPluginCall) {
        guard let name = call.getString("name").flatMap(Self.safeName),
              let mimeType = call.getString("mimeType"), Self.mimeTypes.contains(mimeType),
              let base64 = call.getString("data"), base64.count <= Self.maxBytes / 3 * 4 + 4,
              let data = Data(base64Encoded: base64, options: .ignoreUnknownCharacters)
        else { return call.reject("This file cannot be shared", "INVALID") }
        do {
            present([try Self.writeExport(name: name, data: data)], call)
        } catch {
            call.reject("The file could not be saved", "WRITE_FAILED")
        }
    }

    /// Keeps only the latest export, so finished downloads do not pile up.
    static func writeExport(name: String, data: Data) throws -> URL {
        let manager = FileManager.default
        let dir = manager.temporaryDirectory.appendingPathComponent("exports", isDirectory: true)
        if manager.fileExists(atPath: dir.path) { try manager.removeItem(at: dir) }
        try manager.createDirectory(at: dir, withIntermediateDirectories: true)
        let file = dir.appendingPathComponent(name)
        try data.write(to: file, options: [.atomic, .completeFileProtection])
        return file
    }

    /// The last path segment with only safe characters, or nil when nothing usable is left.
    static func safeName(_ raw: String) -> String? {
        let allowed = CharacterSet(charactersIn: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789._-")
        let base = raw.split(separator: "/").last.map(String.init) ?? ""
        let cleaned = String(base.unicodeScalars.map { allowed.contains($0) ? Character($0) : "_" }).suffix(100)
        return cleaned.isEmpty || cleaned.hasPrefix(".") ? nil : String(cleaned)
    }

    private func present(_ items: [Any], _ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            guard let host = self?.bridge?.viewController else { return call.reject("Sharing is not available", "UNAVAILABLE") }
            let sheet = UIActivityViewController(activityItems: items, applicationActivities: nil)
            sheet.completionWithItemsHandler = { _, completed, _, error in
                if error != nil { call.reject("The file could not be shared", "SHARE_FAILED") } else { call.resolve(["completed": completed]) }
            }
            if let popover = sheet.popoverPresentationController {
                popover.sourceView = host.view
                popover.sourceRect = CGRect(x: host.view.bounds.midX, y: host.view.bounds.midY, width: 0, height: 0)
                popover.permittedArrowDirections = []
            }
            host.present(sheet, animated: true)
        }
    }
}
