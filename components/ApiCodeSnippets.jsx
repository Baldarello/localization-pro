import { jsx, jsxs } from "react/jsx-runtime";
import { useState, useMemo } from "react";
import { Box, Tabs, Tab, IconButton, Tooltip, Paper, Typography } from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import { generateExampleFromSchema } from "./apiSpecUtils";
const API_BASE_URL = "https://localizationpro-api.tnl.one";
const generateCurlSnippet = (path, method, details, spec) => {
  let curl = `curl -X ${method.toUpperCase()} "${API_BASE_URL}/api/v1${path}" \\`;
  const headers = { "Content-Type": "application/json" };
  for (const [key, value] of Object.entries(headers)) {
    curl += `
  -H "${key}: ${value}" \\`;
  }
  if (details.requestBody) {
    const schema = details.requestBody.content["application/json"].schema;
    const example = generateExampleFromSchema(schema, spec);
    curl += `
  -d '${JSON.stringify(example, null, 2)}'`;
  } else {
    curl = curl.slice(0, -2);
  }
  return curl;
};
const generateJsSnippet = (path, method, details, spec) => {
  let js = `const url = "${API_BASE_URL}/api/v1${path}";
`;
  const options = {
    method: method.toUpperCase(),
    headers: { "Content-Type": "application/json" }
  };
  if (details.requestBody) {
    const schema = details.requestBody.content["application/json"].schema;
    const example = generateExampleFromSchema(schema, spec);
    options.body = `JSON.stringify(${JSON.stringify(example, null, 2)})`;
  }
  js += `const options = {
  method: '${options.method}',
  headers: ${JSON.stringify(options.headers)},
`;
  if (options.body) {
    js += `  body: ${options.body}
`;
  }
  js += `};

`;
  js += `fetch(url, options)
  .then(res => res.json())
  .then(json => console.log(json))
  .catch(err => console.error('error:' + err));`;
  return js;
};
const generatePythonSnippet = (path, method, details, spec) => {
  let py = `import requests
import json

`;
  py += `url = "${API_BASE_URL}/api/v1${path}"
`;
  if (details.requestBody) {
    const schema = details.requestBody.content["application/json"].schema;
    const example = generateExampleFromSchema(schema, spec);
    py += `payload = json.dumps(${JSON.stringify(example, null, 4)})
`;
  } else {
    py += `payload = {}
`;
  }
  py += `headers = {'Content-Type': 'application/json'}

`;
  if (details.requestBody) {
    py += `response = requests.request("${method.toUpperCase()}", url, headers=headers, data=payload)
`;
  } else {
    py += `response = requests.request("${method.toUpperCase()}", url, headers=headers)
`;
  }
  py += `
print(response.text)`;
  return py;
};
const generateJavaSnippet = (path, method, details, spec) => {
  const fullUrl = `${API_BASE_URL}/api/v1${path}`;
  const upperMethod = method.toUpperCase();
  let java = `import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.io.IOException;

public class ApiRequest {
    public static void main(String[] args) throws IOException, InterruptedException {
        HttpClient client = HttpClient.newHttpClient();
`;
  let requestBuilder = `HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("${fullUrl}"))
                .header("Content-Type", "application/json")`;
  if (details.requestBody) {
    const schema = details.requestBody.content["application/json"].schema;
    const example = generateExampleFromSchema(schema, spec);
    const jsonBody = JSON.stringify(example, null, 2);
    java += `
        String jsonBody = """
${jsonBody}
        """;
`;
    requestBuilder += `
                .${upperMethod}(HttpRequest.BodyPublishers.ofString(jsonBody))`;
  } else {
    requestBuilder += `
                .${upperMethod}()`;
  }
  requestBuilder += `
                .build();`;
  java += `
        ${requestBuilder}
`;
  java += `
        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

        System.out.println("Status Code: " + response.statusCode());
        System.out.println("Response Body: " + response.body());
    }
}`;
  return java;
};
const generateDartSnippet = (path, method, details, spec) => {
  const fullUrl = `${API_BASE_URL}/api/v1${path}`;
  const lowerMethod = method.toLowerCase();
  let dart = `import 'package:http/http.dart' as http;
import 'dart:convert';

void main() async {
  var url = Uri.parse('${fullUrl}');
  var headers = {"Content-Type": "application/json"};
`;
  let methodCall;
  if (details.requestBody) {
    const schema = details.requestBody.content["application/json"].schema;
    const example = generateExampleFromSchema(schema, spec);
    const jsonBody = JSON.stringify(example, null, 2);
    dart += `
  var body = json.encode(${jsonBody});
`;
    methodCall = `await http.${lowerMethod}(url, headers: headers, body: body);`;
  } else {
    methodCall = `await http.${lowerMethod}(url, headers: headers);`;
  }
  dart += `
  var response = ${methodCall}

  print('Response status: \${response.statusCode}');
  print('Response body: \${response.body}');
}`;
  return dart;
};
const generatePhpSnippet = (path, method, details, spec) => {
  const fullUrl = `${API_BASE_URL}/api/v1${path}`;
  const upperMethod = method.toUpperCase();
  let php = `<?php

$curl = curl_init();

curl_setopt_array($curl, [
  CURLOPT_URL => "${fullUrl}",
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_ENCODING => "",
  CURLOPT_MAXREDIRS => 10,
  CURLOPT_TIMEOUT => 30,
  CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
  CURLOPT_CUSTOMREQUEST => "${upperMethod}",`;
  if (details.requestBody) {
    const schema = details.requestBody.content["application/json"].schema;
    const example = generateExampleFromSchema(schema, spec);
    const jsonBody = JSON.stringify(example, null, 2);
    php += `
  CURLOPT_POSTFIELDS => '${jsonBody.replace(/'/g, "\\'")}',`;
  }
  php += `
  CURLOPT_HTTPHEADER => [
    "Content-Type: application/json"
  ],
]);

$response = curl_exec($curl);
$err = curl_error($curl);

curl_close($curl);

if ($err) {
  echo "cURL Error #:" . $err;
} else {
  echo $response;
}
`;
  return php;
};
const generateCSharpSnippet = (path, method, details, spec) => {
  const fullUrl = `${API_BASE_URL}/api/v1${path}`;
  const upperMethod = method.toUpperCase();
  let csharp = `using System;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Text;
using System.Threading.Tasks;

class ApiClient
{
    private static readonly HttpClient client = new HttpClient();

    static async Task Main(string[] args)
    {
        await CallApi();
    }

    static async Task CallApi()
    {
        client.DefaultRequestHeaders.Accept.Clear();
        client.DefaultRequestHeaders.Accept.Add(
            new MediaTypeWithQualityHeaderValue("application/json"));

        var url = "${fullUrl}";
`;
  let requestBlock = "";
  if (details.requestBody) {
    const schema = details.requestBody.content["application/json"].schema;
    const example = generateExampleFromSchema(schema, spec);
    const jsonBody = JSON.stringify(example, null, 2);
    csharp += `
        var jsonContent = new StringContent(
            @"${jsonBody.replace(/"/g, '""')}",
            Encoding.UTF8,
            "application/json");
`;
  }
  if (upperMethod === "GET") {
    requestBlock = `var response = await client.GetAsync(url);`;
  } else if (upperMethod === "DELETE") {
    requestBlock = `var response = await client.DeleteAsync(url);`;
  } else if (upperMethod === "POST") {
    const content = details.requestBody ? "jsonContent" : 'new StringContent("{}", Encoding.UTF8, "application/json")';
    requestBlock = `var response = await client.PostAsync(url, ${content});`;
  } else if (upperMethod === "PUT") {
    const content = details.requestBody ? "jsonContent" : 'new StringContent("{}", Encoding.UTF8, "application/json")';
    requestBlock = `var response = await client.PutAsync(url, ${content});`;
  } else {
    requestBlock = `
        var request = new HttpRequestMessage(new HttpMethod("${upperMethod}"), url);
${details.requestBody ? "        request.Content = jsonContent;" : ""}
        var response = await client.SendAsync(request);`;
  }
  csharp += `
        try
        {
            ${requestBlock}
            
            if (response.IsSuccessStatusCode)
            {
                string responseBody = await response.Content.ReadAsStringAsync();
                Console.WriteLine(responseBody);
            }
            else
            {
                Console.WriteLine($"Error: {response.StatusCode} {response.ReasonPhrase}");
            }
        }
        catch (Exception e)
        {
            Console.WriteLine($"Request failed: {e.Message}");
        }
    }
}`;
  return csharp;
};
const ApiCodeSnippets = ({ path, method, details, spec }) => {
  const [tab, setTab] = useState(0);
  const [copied, setCopied] = useState(false);
  const snippets = useMemo(() => {
    return [
      { label: "cURL", code: generateCurlSnippet(path, method, details, spec) },
      { label: "JavaScript", code: generateJsSnippet(path, method, details, spec) },
      { label: "Python", code: generatePythonSnippet(path, method, details, spec) },
      { label: "Java", code: generateJavaSnippet(path, method, details, spec) },
      { label: "Dart", code: generateDartSnippet(path, method, details, spec) },
      { label: "PHP", code: generatePhpSnippet(path, method, details, spec) },
      { label: "C#", code: generateCSharpSnippet(path, method, details, spec) }
    ];
  }, [path, method, details, spec]);
  const handleTabChange = (event, newValue) => {
    setTab(newValue);
    setCopied(false);
  };
  const handleCopy = () => {
    navigator.clipboard.writeText(snippets[tab].code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2e3);
  };
  return /* @__PURE__ */ jsxs(Paper, { variant: "outlined", sx: { display: "flex", flexDirection: "column", height: "100%" }, children: [
    /* @__PURE__ */ jsx(Typography, { variant: "subtitle1", gutterBottom: true, sx: { fontWeight: "bold", px: 2, pt: 2 }, children: "Request Examples" }),
    /* @__PURE__ */ jsx(Box, { sx: { borderBottom: 1, borderColor: "divider", px: 1 }, children: /* @__PURE__ */ jsx(
      Tabs,
      {
        value: tab,
        onChange: handleTabChange,
        variant: "scrollable",
        scrollButtons: "auto",
        allowScrollButtonsMobile: true,
        children: snippets.map((s) => /* @__PURE__ */ jsx(Tab, { label: s.label, sx: { textTransform: "none" } }, s.label))
      }
    ) }),
    /* @__PURE__ */ jsxs(Box, { sx: { position: "relative", flexGrow: 1, minHeight: 200 }, children: [
      /* @__PURE__ */ jsx(Tooltip, { title: copied ? "Copied!" : "Copy to clipboard", children: /* @__PURE__ */ jsx(IconButton, { onClick: handleCopy, sx: { position: "absolute", top: 8, right: 8, zIndex: 1 }, children: copied ? /* @__PURE__ */ jsx(CheckIcon, { fontSize: "small", color: "success" }) : /* @__PURE__ */ jsx(ContentCopyIcon, { fontSize: "small" }) }) }),
      /* @__PURE__ */ jsx(
        Box,
        {
          component: "pre",
          sx: {
            m: 0,
            p: 2,
            bgcolor: "action.hover",
            whiteSpace: "pre-wrap",
            wordBreak: "break-all",
            fontFamily: "monospace",
            fontSize: "0.8rem",
            lineHeight: 1.6,
            height: "100%",
            overflow: "auto",
            borderBottomLeftRadius: "inherit",
            borderBottomRightRadius: "inherit"
          },
          children: /* @__PURE__ */ jsx("code", { children: snippets[tab].code })
        }
      )
    ] })
  ] });
};
var ApiCodeSnippets_default = ApiCodeSnippets;
export {
  ApiCodeSnippets_default as default
};
