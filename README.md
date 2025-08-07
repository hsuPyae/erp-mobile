# ERP-Mobile

ERP-Mobile, powered by PWA, enables Topup Card sales through a mobile application, supporting both online and offline functionality.

## Key Features

1. **Offline Capability:** The application functions seamlessly both online and offline.
1. **Offline Data Caching:** Product and customer information are cached in IndexedDB to facilitate offline sales.
1. **Customer Search:** Users can search for customers by ID to initiate sales:
    1. The application searches the local IndexedDB first.
    1. If the customer is not found locally, the application fetches the data from the backend via a provided API.
1. **Offline Sales Synchronization:** Sales transactions are initially saved to IndexedDB upon checkout. The Background Sync API is then used to synchronize these transactions with the backend when an internet connection is available.

## App's Flow - How initialize and load

```plantuml
@startuml
start
    :index.html;
    note
        Load below js in header
        <<js/auth/auth.js>>
        <<js/modules/products.js>>
        <<js/modules/customers.js>>
    endnote
    group auth.js
        :Auth to Backend;
        if (IsSuccess?) then (Yes)
            #pink:SetAuthKeyToCache;
            group products.js
            :LoadProductsToIndexedDB;
            endgroup
            group customers.js
            :LoadCustomersToIndexedDB;
            endgroup
            :Redirect to <<home.html>>;
        else (No)
            :<<404>>;
            kill
        endif
    endgroup
    :home.html;
    note
        Load below js in header
        <<js/home/home.js>>
        <<js/api/api.js>>
        <<js/db/db.js>>
        <<js/modules/user.js>>
        <<js/components/tabbar.js>>
    endnote
    if (IsUserInfoInCache?) then(Yes)
        :GetLoginNameFromCache;
    else (No)
        :FetchFromBackEnd;
    endif
    :ShowLoginName;
end
@enduml
```

---

## Auth and Authorization

```plantuml
autonumber
actor ERPMobile as m <<(M,#ADD1B2) https://erp.mobile.net>>
participant Proxy as proxy #red
participant apiSix as gw <<(A,#ADD1B2)>>
participant LDAP as ldap #lightgray
participant OdooAPI as api <<(O,#ADD1B2)>>
participant ERP as erp <<(E,#ADD1B2)>>
m -> gw:Request <<AuthKey>>\nwith LDAP Creds
gw <-> ldap:Validate
gw -> m:Response <<AuthKey>>
m -> gw:Request <<AuthorizationToken>>\nwith AuthKey and LDAP Creds
gw -> api:Pass request
api -> erp:Auth to ERP with LDAP Creds
erp -> api:Generate <<AuthorizationToken>>\nand response it
api -> gw:Response <<AuthorizationToken>>
gw -> m:Pass response
```

---

## New Auth and Authz call flow

```plantuml
Mobile -> OdooAPI:Request AuthKey with LDAP Creds
OdooAPI -> Mobile:Reponse AuthToken
Mobile -> OdooAPI:Request AuthZ token with LDAP Creds,AuthKey
OdooAPI -> ERP:Request AuthZ token with LDAP Creds
ERP -> OdooAPI:Response AuthZ token
OdooAPI -> Mobile:Response AuthZ token
Mobile -> OdooAPI:Data call with Login and AuthZ token
```
---

```plantuml
@startuml
title "auth.js"
start
    :GetCreds;
    :AuthToBackEnd;
    if (IsReponse.OK) then (Yes)
        :SaveAuthKeytoLocalCache;
        :FetchDataFromBackEnd;
        note
            Products and Customers
        end note
        :LoadToIndexedDB;
    else (No)
    endif
end
@enduml
```

## Sale Process

```plantuml
@startuml
title "Sales Process"
start
    :Submit;
    :Save to IndexedDB;
    group "ServiceWorker"
        if (Is Online?) then (Yes)
            :Search synced == false;
            repeat
                :Send to Backend;
                if (Is Success?) then (Yes)
                    :Set `synced = true`;
                else (No)
                    :RetryByBackgroundSyncAPI;
                    kill
                endif
            repeat while (More data?) is (Yes) not (No)
        else (No)
            :AutomaticallyRetry;
            kill
        endif
    endgroup
stop
@enduml
```

## Sales-Schema

```plantuml
@startjson
    title frnt.erp.mobile.sale
        {
          "login": "ADMIN",
          "customer_id": "2501132",
          "tx_date": "2025/03/17",
          "synced": false,
          "tx_id": "uiid",
          "session_id": "WS-2025-04-01-0001",
          "lines": [
            {
              "product_id": 232,
              "price": 1000,
              "qty": 10,
              "discount_perc": 0
            },
            {
                "product_id": 453,
                "price": 1500,
                "qty": 10,
                "discout_perc": 0
            }
          ]
        }
        @endjson
```

## Components and End2End call Flow

```plantuml
@startuml
title "Components and End2End call Flow"
start
    :Login;
    :Authenticate;
    note
        Auth Server
    end note
    :Fetch Data;
    note
        - Session
        - Customer (Way -> Tsp)
        - Assign Product
    end note
    :SubmitSaleTx;
    note
        OdooAPI
    end note
    :Logout;
    note
        - CleanData
        - SessionClose
    end note
end
@enduml
```

## Whole Sale Session

```plantuml
@startuml
start
    :ProcessSaleTx<<process_sale_tx(para)>>;
    note
        -
    end note
    :GetOpenSessionWithLogin;
    :AddToERPMobileSale;

end
@enduml
```

## CSS build

```bash
1. run this npm install tailwindcss @tailwindcss/cli
2. At input.css @import "tailwindcss";
3. npx @tailwindcss/cli -i ./input.css -o ./output.css --watch
4. <link href="./output.css" rel="stylesheet">
BOOM !
```

### For during` development

`npx @tailwindcss/cli -i ./input.css -o ./output.css --watch`

`npx tailwindcss -i ./global.css -o ./public/output.css --watch`

### For Prod

`npx tailwindcss -i ./global.css -o ./public/output.css --minify`
`RUN npx tailwindcss -i ./input.css -o ./output.css --minify --content "./*.html" "./js/**/*.js"`
`RUN npx tailwindcss -i ./input.css -o ./output.css --minify --content "./*.html" "./js/**/*.js" "./config/**/*.js"`


## HTTPS Setup

---

### 1. **Install mkcert**

If you haven’t installed `mkcert` yet, let’s start there:

#### a. Install `mkcert` and `nss`:

```bash
brew install mkcert
brew install nss  # This is necessary for Firefox users
```

#### b. Create the Local CA (Certificate Authority):

Run the following command to create a local CA that your machine will trust:

```bash
mkcert -install
```

This will generate and install a local root certificate that your system and browsers trust.

---

### 2. **Generate SSL Certificates for Your Local Development**

Now we’ll generate the SSL certificates using `mkcert` for `localhost`.

#### a. Generate SSL Certificate for `localhost`:

Run the following command in your app's root directory (or wherever you want the certificates to be saved):

```bash
mkcert localhost
```

This will create two files in the current directory:

- **localhost.pem** (The certificate)
- **localhost-key.pem** (The private key)

These files are the SSL certificates you’ll use to run your server with HTTPS.

---

### 3. **Configure Python HTTP Server to Use HTTPS**

Now that you have the certificate and private key, let’s configure your Python HTTP server to use them.

#### a. Create a Simple Python HTTPS Server

1. **Navigate to your app's directory**, where your `localhost.pem` and `localhost-key.pem` files are located.

2. **Create a Python script** for your HTTPS server. For example, let’s call it `https_server.py`. You can place this script in your app’s root directory.

   The script will look like this:

   ```python
   import http.server
   import ssl

   # Set up your handler and port
   handler = http.server.SimpleHTTPRequestHandler
   server_address = ('0.0.0.0', 8000)  # This binds to all interfaces (make sure you can access it from other devices)

   # Create the HTTP server
   httpd = http.server.HTTPServer(server_address, handler)

   # Wrap the HTTP server with SSL
   httpd.socket = ssl.wrap_socket(httpd.socket,
                                  keyfile="localhost-key.pem",   # Path to your private key
                                  certfile="localhost.pem",      # Path to your certificate
                                  server_side=True)

   print("Serving on https://localhost:8000")
   httpd.serve_forever()
   ```

   This script:

   - Uses `SimpleHTTPRequestHandler` to serve files (like your current `http.server`).
   - Binds to `0.0.0.0` and listens on port `8000` (you can change the port if you like).
   - Configures SSL using the `localhost.pem` (certificate) and `localhost-key.pem` (private key) files.

#### b. Run the HTTPS Server:

After saving the script (`https_server.py`), run the server using the following command:

```bash
python3 https_server.py
```

You should see the output:

```bash
Serving on https://localhost:8000
```

Now, your server is running with HTTPS on `https://localhost:8000`.

---

### 4. **Test the HTTPS Connection**

#### a. Access in Browser

- Open your browser and visit `https://localhost:8000`.
- You should see your website served over HTTPS.

#### b. Handling SSL Warnings

- Since you’re using a locally trusted certificate generated by `mkcert`, your browser should trust it automatically. You might see a padlock icon next to the URL (indicating that it's secure).

- If there’s any warning, it’s usually because the certificate is only trusted locally (i.e., it’s not from a well-known certificate authority). You can click through the warning and proceed.

---

### 5. **Access from Other Devices (Optional)**

If you want to access your local server from a different device (e.g., from your phone or another computer), you'll need to:

1. **Find your local IP address:**
   On your Mac, run:

   ```bash
   ifconfig | grep inet
   ```

   Look for the IP address that’s associated with your Wi-Fi network (usually something like `192.168.x.x`).

2. **Update Your `/etc/hosts` File (Optional):**
   To access the server using a custom domain (e.g., `dev.local`), you can update your `/etc/hosts` file to point to your local IP:

   ```bash
   sudo nano /etc/hosts
   ```

   Add the line:

   ```
   192.168.x.x   dev.local
   ```

   Replace `192.168.x.x` with your actual local IP address.

3. **Access from Another Device:**
   On another device connected to the same network, open your browser and visit `https://<your-local-ip>:8000` or `https://dev.local:8000` (if you set up a custom domain).

---

### 6. **Important Notes:**

- **Directory Location:** Make sure the certificates (`localhost.pem` and `localhost-key.pem`) are placed in the same directory as your Python script (`https_server.py`) or adjust the paths in the script accordingly.
- **Persistent Certificate Installation:** Since `mkcert` installs the root CA to your system’s trusted store, this should persist across restarts.
- **Browser Cache:** If you’ve previously visited the server over HTTP, the browser might cache the connection. Clearing the cache or using an incognito window may help.

---

### Summary of Steps:

1. **Install `mkcert`** via Homebrew.
2. **Generate certificates** for `localhost` with `mkcert localhost`.
3. **Create an HTTPS server** using Python (`https_server.py`).
4. **Run the server** with `python3 https_server.py`.
5. **Test in the browser** by visiting `https://localhost:8000`.
6. **Access from other devices** by using the local IP or modifying `/etc/hosts`.
