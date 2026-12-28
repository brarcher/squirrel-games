# Copyright (c) 2026 Branden Archer. All rights reserved.
# Licensed under the BSD 3-Clause License; see LICENSE in the project root.
# SPDX-License-Identifier: BSD-3-Clause

"""Minimal zero-dependency Bazel rules for building and serving static web bundles."""

WebBundleInfo = provider(
    doc = "Provides the built static website root directory.",
    fields = {
        "root": "Directory File (TreeArtifact) containing the built web assets.",
    },
)

def _web_bundle_impl(ctx):
    out_dir = ctx.actions.declare_directory(ctx.label.name)
    pkg_prefix = ctx.label.package + "/" if ctx.label.package else ""

    copy_cmds = ["set -euo pipefail", 'mkdir -p "$1"']
    for src in ctx.files.srcs:
        rel_path = src.short_path
        if pkg_prefix and rel_path.startswith(pkg_prefix):
            rel_path = rel_path[len(pkg_prefix):]
        dest = '"$1"/' + rel_path
        copy_cmds.append('mkdir -p "$(dirname ' + dest + ')"')
        copy_cmds.append('cp "' + src.path + '" ' + dest)

    ctx.actions.run_shell(
        inputs = ctx.files.srcs,
        outputs = [out_dir],
        arguments = [out_dir.path],
        command = "\n".join(copy_cmds),
        mnemonic = "WebBundle",
        progress_message = "Building web bundle %s" % ctx.label,
    )

    return [
        DefaultInfo(
            files = depset([out_dir]),
            runfiles = ctx.runfiles(files = [out_dir]),
        ),
        WebBundleInfo(root = out_dir),
    ]

web_bundle = rule(
    implementation = _web_bundle_impl,
    attrs = {
        "srcs": attr.label_list(
            allow_files = True,
            mandatory = True,
            doc = "Source files to copy into the output web bundle.",
        ),
    },
    doc = "Packages static web files into a build output directory.",
)

def _web_server_impl(ctx):
    site_root = ctx.attr.site[WebBundleInfo].root
    server_script = ctx.file._server
    launcher = ctx.actions.declare_file(ctx.label.name + "_launcher.sh")

    ws = ctx.workspace_name
    launcher_content = """#!/usr/bin/env bash
set -euo pipefail
RUNFILES_ROOT="${{RUNFILES_DIR:-$0.runfiles}}"
exec python3 "$RUNFILES_ROOT/{ws}/{server}" \\
  --dir "$RUNFILES_ROOT/{ws}/{site}" \\
  --port "${{PORT:-{port}}}" \\
  "$@"
""".format(
        ws = ws,
        server = server_script.short_path,
        site = site_root.short_path,
        port = ctx.attr.port,
    )

    ctx.actions.write(
        output = launcher,
        content = launcher_content,
        is_executable = True,
    )

    runfiles = ctx.runfiles(files = [server_script, site_root])
    return [
        DefaultInfo(
            executable = launcher,
            runfiles = runfiles,
        ),
    ]

web_server = rule(
    implementation = _web_server_impl,
    executable = True,
    attrs = {
        "site": attr.label(
            mandatory = True,
            providers = [WebBundleInfo],
            doc = "The web_bundle target to serve.",
        ),
        "port": attr.int(
            default = 8000,
            doc = "Default port to listen on.",
        ),
        "_server": attr.label(
            default = Label("//tools:serve.py"),
            allow_single_file = True,
        ),
    },
    doc = "Runs a simple local HTTP server for a web_bundle target.",
)

def _node_test_impl(ctx):
    entry = ctx.file.entry
    launcher = ctx.actions.declare_file(ctx.label.name + "_test.sh")
    ws = ctx.workspace_name

    launcher_content = """#!/usr/bin/env bash
set -euo pipefail
RUNFILES_ROOT="${{RUNFILES_DIR:-$0.runfiles}}"
exec node --test "$RUNFILES_ROOT/{ws}/{entry}"
""".format(
        ws = ws,
        entry = entry.short_path,
    )

    ctx.actions.write(
        output = launcher,
        content = launcher_content,
        is_executable = True,
    )

    runfiles = ctx.runfiles(files = [entry] + ctx.files.data)
    return [
        DefaultInfo(
            executable = launcher,
            runfiles = runfiles,
        ),
    ]

node_test = rule(
    implementation = _node_test_impl,
    test = True,
    attrs = {
        "entry": attr.label(
            allow_single_file = True,
            mandatory = True,
            doc = "Node test file to execute with `node --test`.",
        ),
        "data": attr.label_list(
            allow_files = True,
            doc = "Source and config files required by the test at runtime.",
        ),
    },
    doc = "Runs a Node.js ES module unit test without external Bazel dependencies.",
)
