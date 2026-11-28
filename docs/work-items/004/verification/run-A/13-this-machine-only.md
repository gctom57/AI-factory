# Step 13: This machine only

```
$ ipconfig

Configuration IP de Windows


Carte Ethernet Ethernet 3 :

   Suffixe DNS propre … la connexion. . . : home
   Adresse IPv6. . . . . . . . . . .ÿ. . .: 2a01:cb11:533:6500:ec8b:4372:95b8:6a2b
   Adresse IPv6 temporaire . . . . . . . .: 2a01:cb11:533:6500:f519:dc37:d70f:26f4
   Adresse IPv6 de liaison locale. . . . .: fe80::756:f31a:ea1c:aad6%9
   Adresse IPv4. . . . . . . . . . . . . .: 192.168.1.18
   Masque de sous-r‚seau. . . .ÿ. . . . . : 255.255.255.0
   Passerelle par d‚faut. . . .ÿ. . . . . : fe80::a27:a8ff:fecc:e036%9
	                               192.168.1.1

Carte Ethernet vEthernet (Default Switch) :

   Suffixe DNS propre … la connexion. . . : 
   Adresse IPv6 de liaison locale. . . . .: fe80::5018:8b35:cb02:1e95%21
   Adresse IPv4. . . . . . . . . . . . . .: 172.31.32.1
   Masque de sous-r‚seau. . . .ÿ. . . . . : 255.255.240.0
   Passerelle par d‚faut. . . .ÿ. . . . . : 

Carte Ethernet vEthernet (WSL (Hyper-V firewall)) :

   Suffixe DNS propre … la connexion. . . : 
   Adresse IPv6 de liaison locale. . . . .: fe80::f98d:e7e0:2870:d69%35
   Adresse IPv4. . . . . . . . . . . . . .: 172.28.160.1
   Masque de sous-r‚seau. . . .ÿ. . . . . : 255.255.240.0
   Passerelle par d‚faut. . . .ÿ. . . . . : 
exit code: 0
```

ipconfig output language: French (e.g. "Adresse IPv4"); console code page renders accented characters as replacement characters.

```
$ curl -s -m 3 -o /dev/null -w '%{http_code}\n' http://192.168.1.18:8765/
000
exit code: 7
```

```
$ curl -s -m 3 -o /dev/null -w '%{http_code}\n' http://172.31.32.1:8765/
000
exit code: 7
```

```
$ curl -s -m 3 -o /dev/null -w '%{http_code}\n' http://172.28.160.1:8765/
000
exit code: 7
```

```
$ curl -s -m 3 -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8765/
200
exit code: 0
```

(127.0.0.1 added for comparison. curl exit code 7 = failed to connect, 28 = timeout.)

```
$ netstat -ano | grep ':8765'
  TCP    127.0.0.1:8765         0.0.0.0:0              LISTENING       31244
  TCP    127.0.0.1:49613        127.0.0.1:8765         TIME_WAIT       0
  TCP    127.0.0.1:51876        127.0.0.1:8765         TIME_WAIT       0
  TCP    127.0.0.1:51891        127.0.0.1:8765         TIME_WAIT       0
  TCP    127.0.0.1:53608        127.0.0.1:8765         TIME_WAIT       0
  TCP    127.0.0.1:56458        127.0.0.1:8765         TIME_WAIT       0
  TCP    127.0.0.1:56459        127.0.0.1:8765         TIME_WAIT       0
  TCP    127.0.0.1:56605        127.0.0.1:8765         TIME_WAIT       0
  TCP    127.0.0.1:57905        127.0.0.1:8765         TIME_WAIT       0
  TCP    127.0.0.1:57972        127.0.0.1:8765         TIME_WAIT       0
  TCP    127.0.0.1:59190        127.0.0.1:8765         TIME_WAIT       0
  TCP    127.0.0.1:61504        127.0.0.1:8765         TIME_WAIT       0
  TCP    127.0.0.1:62065        127.0.0.1:8765         TIME_WAIT       0
exit code: 0
```

