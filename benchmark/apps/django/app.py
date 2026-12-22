"""The bakery test site in Django, with the middleware that `startproject` turns on."""
import json
import os
import sys
import time
from pathlib import Path

from django.conf import settings
from django.http import FileResponse
from django.shortcuts import render
from django.urls import path
from django.views.generic import RedirectView

HERE = Path(__file__).resolve().parent
SHARED = HERE.parent / "shared"

settings.configure(
    DEBUG=False,
    SECRET_KEY="test-site-only",
    ALLOWED_HOSTS=["localhost"],
    ROOT_URLCONF=__name__,
    MIDDLEWARE=[
        "django.middleware.security.SecurityMiddleware",
        "django.middleware.common.CommonMiddleware",
        "django.middleware.csrf.CsrfViewMiddleware",
        "django.middleware.clickjacking.XFrameOptionsMiddleware",
    ],
    TEMPLATES=[{"BACKEND": "django.template.backends.django.DjangoTemplates", "DIRS": [HERE / "templates"]}],
)

LOAVES = json.loads((SHARED / "loaves.json").read_text(encoding="utf-8"))


def home(request):
    response = render(request, "home.html", {"origin": os.environ["ORIGIN"], "loaves": LOAVES})
    response.set_cookie("session", "abc123")
    return response


def page(title, status=200):
    return lambda request, exception=None: render(request, "page.html", {"title": title}, status=status)


def file(name, kind, wait=0.0):
    def view(request):
        time.sleep(wait)
        return FileResponse((SHARED / name).open("rb"), content_type=kind)
    return view


urlpatterns = [
    path("", home),
    path("starter", page("Our starter")),
    path("cakes", page("Cakes to order")),
    path("basket", page("Your basket")),
    path("fr", page("Boulangerie")),
    path("old-1", RedirectView.as_view(url="/old-2", permanent=True)),
    path("old-2", RedirectView.as_view(url="/starter", permanent=True)),
    path("blocking.js", file("blocking.js", "text/javascript", wait=0.6)),
    path("app.js", file("app.js", "text/javascript")),
    path("bread.bmp", file("bread.bmp", "image/bmp")),
    path("robots.txt", file("robots.txt", "text/plain")),
]
handler404 = page("Not found", status=404)

if __name__ == "__main__":
    from django.core.management import execute_from_command_line
    execute_from_command_line([sys.argv[0], "runserver", "--noreload", os.environ["PORT"]])
