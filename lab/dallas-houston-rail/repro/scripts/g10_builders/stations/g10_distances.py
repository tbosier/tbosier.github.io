"""G10 station-to-job-center distances and LODES job counts.
Coordinates: OpenStreetMap via Nominatim/Overpass (queried 2026-12-03), except where noted.
Usage: python3 -I g10_distances.py <lodes_dir> <out_dir>
"""
import csv, gzip, math, sys, os, json

R_KM = 6371.0088  # IUGG mean Earth radius
def hav(lat1, lon1, lat2, lon2):
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lon2 - lon1)
    a = math.sin(dp/2)**2 + math.cos(p1)*math.cos(p2)*math.sin(dl/2)**2
    return 2*R_KM*math.asin(math.sqrt(a))

NOM = "OpenStreetMap via Nominatim search, queried 2026-12-03, "
STATIONS = {
 "Dallas Terminal": (32.767, -96.802,
   "Derived: approximate centre of the strip south of IH-30 between South Riverfront Blvd and the UPRR line (OSM ways 896933712, 913177180, 1156349037 via Overpass 2026-12-03); uncertainty about +/-0.5 km"),
 "Houston Terminal (Northwest Mall)": (29.7991874, -95.4538700,
   NOM + "OSM way 123682524 'Northwest Mall' building centroid"),
 "Brazos Valley (Roans Prairie)": (30.5845417, -95.9440983,
   "OpenStreetMap via Overpass 2026-12-03, node 224789414 = junction of TX 30 (way 144881147) and TX 90 (way 125985769); FEIS puts the station northwest of this junction, so the station itself is within about 1 km"),
}
CENTERS = {
 "Houston Terminal (Northwest Mall)": [
  ("Downtown Houston", 29.7565587, -95.3652442, NOM+"OSM way 1337492491 place=suburb 'Downtown'"),
  ("Energy Corridor (I-10 / SH 6)", 29.7849021, -95.6174040, NOM+"OSM node 12401104922 place=suburb 'Energy Corridor'"),
  ("Galleria / Uptown", 29.7455625, -95.4613638, NOM+"OSM way 509216060 place=suburb 'Uptown'"),
  ("Texas Medical Center", 29.7100796, -95.3973355, NOM+"OSM way 156019788 place=suburb 'Texas Medical Center'"),
  ("Greenway Plaza", 29.7308912, -95.4302733, NOM+"OSM way 15364051 'Greenway Plaza Drive' centre"),
  ("Westchase", 29.7276152, -95.5593959, NOM+"OSM node 12401104923 place=suburb 'Westchase'"),
  ("Greenspoint", 29.9433189, -95.4077062, NOM+"OSM node 12401104927 place=suburb 'Greenspoint'"),
  ("Bush Intercontinental Airport (IAH)", 29.9841416, -95.3329860, NOM+"OSM way 228729338 aerodrome centroid"),
 ],
 "Dallas Terminal": [
  ("Downtown Dallas", 32.7797876, -96.7980118, NOM+"OSM relation 6573464 'Downtown PID' centroid"),
  ("Uptown Dallas", 32.8007124, -96.7998571, NOM+"OSM relation 6573473 'Uptown PID' centroid"),
  ("Las Colinas", 32.8906896, -96.9618794, NOM+"OSM node 6923537080 place=suburb 'Las Colinas'"),
  ("Legacy (Plano)", 33.0810772, -96.8261794, NOM+"OSM way 422842297 landuse=retail 'Legacy West' centroid"),
  ("DFW Airport", 32.8962047, -97.0458529, NOM+"OSM relation 1870401 aerodrome centroid"),
  ("Dallas Love Field", 32.8452406, -96.8473219, NOM+"OSM relation 6704468 aerodrome centroid"),
 ],
 "Brazos Valley (Roans Prairie)": [
  ("Texas A&M campus (Academic Building)", 30.6157404, -96.3407842, NOM+"OSM way 86199626 'Academic Building'"),
  ("Downtown Bryan (Brazos County Courthouse)", 30.6738777, -96.3705997, NOM+"OSM way 416785190 courthouse"),
  ("Huntsville (Walker County Courthouse)", 30.7233680, -95.5509875, NOM+"OSM way 837330996 courthouse"),
 ],
}

def main(lodes_dir, out_dir):
    # LODES: block internal points from xwalk, jobs from WAC (all jobs, JT00)
    pts = {}
    with gzip.open(os.path.join(lodes_dir, "tx_xwalk.csv.gz"), "rt") as f:
        for r in csv.DictReader(f):
            pts[r["tabblk2020"]] = (float(r["blklatdd"]), float(r["blklondd"]))
    jobs = []
    with gzip.open(os.path.join(lodes_dir, "tx_wac_S000_JT00_2024.csv.gz"), "rt") as f:
        for r in csv.DictReader(f):
            lat, lon = pts[r["w_geocode"]]
            jobs.append((lat, lon, int(r["C000"])))
    def jobs_within(lat, lon, km):
        dlat = km/111.0
        return sum(c for (a, b, c) in jobs if abs(a-lat) < dlat and abs(b-lon) < dlat*1.3 and hav(lat, lon, a, b) <= km)

    rows, lodes_rows = [], []
    for st, (slat, slon, ssrc) in STATIONS.items():
        lodes_rows.append((st + " [station]", slat, slon, jobs_within(slat, slon, 1.0), jobs_within(slat, slon, 2.0), jobs_within(slat, slon, 3.0)))
        for name, lat, lon, src in CENTERS[st]:
            km = hav(slat, slon, lat, lon)
            rows.append([st, name, f"{lat:.7f}", f"{lon:.7f}", f"{km:.1f}", f"{km/1.609344:.1f}", src])
            lodes_rows.append((name, lat, lon, jobs_within(lat, lon, 1.0), jobs_within(lat, lon, 2.0), jobs_within(lat, lon, 3.0)))
    with open(os.path.join(out_dir, "g10_station_distances.csv"), "w", newline="") as f:
        w = csv.writer(f); w.writerow(["station","job_center","lat","lon","km_straight","mi_straight","coord_source"]); w.writerows(rows)
    with open(os.path.join(out_dir, "g10_lodes_jobs_scratch.csv"), "w", newline="") as f:
        w = csv.writer(f); w.writerow(["point","lat","lon","jobs_1km","jobs_2km","jobs_3km"]); w.writerows(lodes_rows)
    for r in rows: print(r[:6])
    for r in lodes_rows: print(r)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
